import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { colors } from '../theme';
import { Proyecto, tecnologias, lugaresDisponibles } from '../api/proyectos';
import { postular } from '../api/postulaciones';
import { ApiError } from '../api/client';

type Props = { proyecto: Proyecto; onVolver: () => void };

export default function DetalleVacanteScreen({ proyecto, onVolver }: Props) {
  const [enviando, setEnviando] = useState(false);
  const [postulado, setPostulado] = useState(false);
  const [error, setError] = useState('');
  const lugares = lugaresDisponibles(proyecto);

  const enviarPostulacion = async () => {
    setError('');
    setEnviando(true);
    try {
      await postular(proyecto.idProyecto);
      setPostulado(true);
    } catch (e) {
      setError(
        e instanceof ApiError
          ? e.message
          : 'No se pudo enviar la postulación. Intenta de nuevo.',
      );
    } finally {
      setEnviando(false);
    }
  };

  return (
    <View style={styles.container}>
      <Pressable onPress={onVolver} style={styles.volver}>
        <Text style={styles.volverTexto}>← Volver a vacantes</Text>
      </Pressable>

      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.proyecto}>{proyecto.titulo}</Text>
        <Text style={styles.empresa}>🏢 {proyecto.razonSocialEmpresa}</Text>

        <View style={styles.datos}>
          <View style={styles.dato}>
            <Text style={styles.datoEtiqueta}>Lugares disponibles</Text>
            <Text style={styles.datoValor}>
              {lugares} de {proyecto.cupoAlumnos}
            </Text>
          </View>
          <View style={styles.dato}>
            <Text style={styles.datoEtiqueta}>Publicado</Text>
            <Text style={styles.datoValor}>📅 {proyecto.fechaPublicacion}</Text>
          </View>
        </View>

        <Text style={styles.seccion}>Descripción del proyecto</Text>
        <Text style={styles.parrafo}>{proyecto.descripcion || 'Sin descripción.'}</Text>

        <Text style={styles.seccion}>Objetivo</Text>
        <Text style={styles.parrafo}>{proyecto.objetivo || 'Sin objetivo especificado.'}</Text>

        <Text style={styles.seccion}>Tecnologías requeridas</Text>
        <View style={styles.chips}>
          {tecnologias(proyecto).map((tec) => (
            <View key={tec} style={styles.chip}>
              <Text style={styles.chipTexto}>{tec}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      <View style={styles.pie}>
        {error !== '' && <Text style={styles.error}>{error}</Text>}
        <Pressable
          disabled={postulado || enviando || lugares === 0}
          onPress={enviarPostulacion}
          style={({ pressed }) => [
            styles.cta,
            (postulado || lugares === 0) && styles.ctaInactivo,
            postulado && styles.ctaListo,
            pressed && styles.ctaPresionado,
          ]}
        >
          {enviando ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.ctaTexto}>
              {postulado
                ? 'Postulación enviada ✓'
                : lugares === 0
                ? 'Sin lugares disponibles'
                : 'Postularse'}
            </Text>
          )}
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  volver: { paddingHorizontal: 16, paddingVertical: 12 },
  volverTexto: { fontSize: 15, color: colors.primary, fontWeight: '600' },
  content: { padding: 16, paddingTop: 4, paddingBottom: 24 },
  proyecto: { fontSize: 24, fontWeight: 'bold', color: colors.text },
  empresa: { fontSize: 15, color: colors.muted, marginTop: 6 },
  datos: { flexDirection: 'row', gap: 10, marginTop: 16 },
  dato: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  datoEtiqueta: { fontSize: 12, color: colors.muted },
  datoValor: { fontSize: 14, fontWeight: '600', color: colors.text, marginTop: 4 },
  seccion: { fontSize: 17, fontWeight: '700', color: colors.text, marginTop: 24, marginBottom: 8 },
  parrafo: { fontSize: 14, lineHeight: 21, color: colors.text },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { backgroundColor: '#E8EEF9', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 5 },
  chipTexto: { fontSize: 13, color: colors.primaryDark },
  pie: {
    padding: 16,
    backgroundColor: colors.card,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  error: { color: colors.danger, fontSize: 13, marginBottom: 10, textAlign: 'center' },
  cta: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  ctaInactivo: { backgroundColor: colors.muted },
  ctaListo: { backgroundColor: colors.success },
  ctaPresionado: { opacity: 0.8 },
  ctaTexto: { color: '#fff', fontSize: 17, fontWeight: 'bold' },
});