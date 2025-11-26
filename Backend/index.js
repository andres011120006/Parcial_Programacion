const express = require('express');
const cors = require('cors');
const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware
app.use(cors());
app.use(express.json());

// Configuración de Supabase
const supabaseUrl = 'https://uiyaghjbdsvnrwvnmycb.supabase.co';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InVpeWFnaGpiZHN2bnJ3dm5teWNiIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc1OTkyNDg0OSwiZXhwIjoyMDc1NTAwODQ5fQ.yG2GLATB2e6kKNcdGIBYzGIcZW6foPcaU9aK37OiJO4';

const supabase = createClient(supabaseUrl, supabaseKey);
console.log(' Conectado a Supabase - Gestor de Metas');

// Rutas de la API para Metas
app.get('/api/metas', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('metas')
      .select('*')
      .order('fecha_creacion', { ascending: false });

    if (error) throw error;
    res.json(data);
  } catch (error) {
    console.error('Error obteniendo metas:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

app.post('/api/metas', async (req, res) => {
  const { titulo, descripcion, categoria, prioridad, progreso, fecha_limite } = req.body;
  
  if (!titulo) {
    return res.status(400).json({ error: 'El título es obligatorio' });
  }

  try {
    const { data, error } = await supabase
      .from('metas')
      .insert([
        { 
          titulo: titulo.trim(),
          descripcion: descripcion ? descripcion.trim() : null,
          categoria: categoria || 'personal',
          prioridad: prioridad || 'media',
          progreso: progreso || 0,
          fecha_limite: fecha_limite || null
        }
      ])
      .select()
      .single();

    if (error) throw error;
    res.status(201).json(data);
  } catch (error) {
    console.error('Error creando meta:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

app.put('/api/metas/:id', async (req, res) => {
  const { id } = req.params;
  const { titulo, descripcion, categoria, prioridad, progreso, fecha_limite, completada } = req.body;

  try {
    const updates = {
      fecha_actualizacion: new Date().toISOString()
    };

    if (titulo !== undefined) updates.titulo = titulo;
    if (descripcion !== undefined) updates.descripcion = descripcion;
    if (categoria !== undefined) updates.categoria = categoria;
    if (prioridad !== undefined) updates.prioridad = prioridad;
    if (progreso !== undefined) updates.progreso = progreso;
    if (fecha_limite !== undefined) updates.fecha_limite = fecha_limite;
    if (completada !== undefined) updates.completada = completada;

    const { data, error } = await supabase
      .from('metas')
      .update(updates)
      .eq('id', id)
      .select()
      .single();

    if (error) throw error;
    
    if (!data) {
      return res.status(404).json({ error: 'Meta no encontrada' });
    }

    res.json(data);
  } catch (error) {
    console.error('Error actualizando meta:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

app.delete('/api/metas/:id', async (req, res) => {
  const { id } = req.params;

  try {
    const { error } = await supabase
      .from('metas')
      .delete()
      .eq('id', id);

    if (error) throw error;

    res.json({ message: 'Meta eliminada correctamente' });
  } catch (error) {
    console.error('Error eliminando meta:', error);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// Ruta de salud
app.get('/api/health', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('metas')
      .select('*')
      .limit(1);

    if (error) throw error;
    res.json({ 
      status: ' OK', 
      message: 'Gestor de Metas funcionando correctamente',
      project: 'uiyaghjbdsvnrwvnmycb'
    });
  } catch (error) {
    res.status(500).json({ 
      status: ' ERROR', 
      message: error.message 
    });
  }
});

app.listen(PORT, () => {
  console.log(` Servidor Gestor de Metas en http://localhost:${PORT}`);
});