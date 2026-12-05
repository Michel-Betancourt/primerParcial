import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { colors } from '../theme';
import { Alumno, actualizarPerfil } from '../api/alumnos';
import { ApiError } from '../api/client';

type Props = { perfil: Alumno; onVolver: () => void };

export default function PerfilScreen({ perfil, onVolver }: Props) {
  const [nombre, setNombre] = useState(perfil.nombreCompleto);
  const [carrera, setCarrera] = useState(perfil.carrera);
  const [semestre, setSemestre] = useState(String(perfil.semestre));
  const [habilidades, setHabilidades] = useState(perfil.habilidadesTecnicas ?? '');
  const [guardando, setGuardando] = useState(false);
  const [mensaje, setMensaje] = useState('');
  const [error, setError] = useState('');

  const guardar = async () => {
    setMensaje('');
    setError('');
    const sem = parseInt(semestre, 10);
    if (nombre.trim() === '' || carrera.trim() === '') {
      setError('El nombre y la carrera son obligatorios.');
      return;
    }
    if (Number.isNaN(sem) || sem < 1 || sem > 14) {
      setError('El semestre debe ser un número entre 1 y 14.');
      return;
    }
    // Normaliza: "react,  python" -> "react, python"
    const limpias = habilidades
      .split(',')
      .map((h) => h.trim())
      .filter((h) => h !== '')
      .join(', ');

    setGuardando(true);
    try {
      await actualizarPerfil(perfil.numeroControl, {
        nombreCompleto: nombre.trim(),
        carrera: carrera.trim(),
        semestre: sem,
        habilidadesTecnicas: limpias,
      });
      setHabilidades(limpias);
      setMensaje('Perfil guardado correctamente ✓');
    } catch (e) {
      setError(
        e instanceof ApiError ? e.message : 'No se pudo guardar. Intenta de nuevo.',
      );
    } finally {
      setGuardando(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={onVolver} style={styles.volver}>
        <Text style={styles.volverTexto}>← Volver al inicio</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text style={styles.titulo}>Mi perfil</Text>
        <Text style={styles.subtitulo}>
          {perfil.correo} · Control {perfil.numeroControl}
        </Text>

        <Text style={styles.etiqueta}>Nombre completo</Text>
        <TextInput style={styles.input} value={nombre} onChangeText={setNombre} />

        <Text style={styles.etiqueta}>Carrera</Text>
        <TextInput style={styles.input} value={carrera} onChangeText={setCarrera} />

        <Text style={styles.etiqueta}>Semestre</Text>
        <TextInput
          style={styles.input}
          value={semestre}
          onChangeText={setSemestre}
          keyboardType="number-pad"
        />

        <Text style={styles.etiqueta}>Habilidades técnicas</Text>
        <TextInput
          style={[styles.input, styles.multilinea]}
          value={habilidades}
          onChangeText={setHabilidades}
          placeholder="Ej: React Native, TypeScript, Python, SQL"
          placeholderTextColor={colors.muted}
          multiline
        />
        <Text style={styles.ayuda}>Sepáralas con comas. Se usan para tus recomendaciones.</Text>

        {error !== '' && <Text style={styles.error}>{error}</Text>}
        {mensaje !== '' && <Text style={styles.exito}>{mensaje}</Text>}

        <Pressable
          style={[styles.boton, guardando && { opacity: 0.7 }]}
          onPress={guardar}
          disabled={guardando}
        >
          {guardando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.botonTexto}>Guardar cambios</Text>
          )}
        </Pressable>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  volver: { paddingHorizontal: 16, paddingVertical: 12 },
  volverTexto: { fontSize: 15, color: colors.primary, fontWeight: '600' },
  content: { padding: 16, paddingTop: 4, paddingBottom: 32 },
  titulo: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  subtitulo: { fontSize: 13, color: colors.muted, marginTop: 4, marginBottom: 12 },
  etiqueta: { fontSize: 13, fontWeight: '600', color: colors.text, marginTop: 14, marginBottom: 6 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    color: colors.text,
  },
  multilinea: { minHeight: 90, textAlignVertical: 'top' },
  ayuda: { fontSize: 12, color: colors.muted, marginTop: 6 },
  error: { color: colors.danger, fontSize: 13, marginTop: 14 },
  exito: { color: colors.success, fontSize: 14, fontWeight: '600', marginTop: 14 },
  boton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 20,
  },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
});