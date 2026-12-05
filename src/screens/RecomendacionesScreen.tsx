import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { colors } from '../theme';
import { Proyecto } from '../api/proyectos';
import { ProyectoRecomendado, recomendarProyectos } from '../api/recomendaciones';

type Props = { onSeleccionar: (proyecto: Proyecto) => void };

// Si la afinidad viene entre 0 y 1 la convierte a porcentaje
const porcentaje = (a: number) => Math.round(a <= 1 ? a * 100 : a);

export default function RecomendacionesScreen({ onSeleccionar }: Props) {
  const [lista, setLista] = useState<ProyectoRecomendado[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');

  const cargar = useCallback(async (esRefresco: boolean) => {
    if (esRefresco) {
      setRefrescando(true);
    } else {
      setCargando(true);
    }
    setError('');
    try {
      const res = await recomendarProyectos(10);
      setLista(res.proyectos ?? []);
    } catch {
      setError('No se pudieron cargar las recomendaciones. Intenta de nuevo en un momento.');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar(false);
  }, [cargar]);

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Recomendados para ti</Text>
      <Text style={styles.subtitulo}>Según tus habilidades técnicas</Text>

      {cargando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.aviso}>
            Analizando tu perfil... la primera vez puede tardar hasta un minuto.
          </Text>
        </View>
      ) : error !== '' ? (
        <View style={styles.centro}>
          <Text style={styles.error}>{error}</Text>
          <Pressable style={styles.reintentar} onPress={() => cargar(false)}>
            <Text style={styles.reintentarTexto}>Reintentar</Text>
          </Pressable>
        </View>
      ) : (
        <FlatList
          data={lista}
          keyExtractor={(item) => String(item.proyecto.idProyecto)}
          contentContainerStyle={styles.lista}
          refreshing={refrescando}
          onRefresh={() => cargar(true)}
          renderItem={({ item }) => (
            <Pressable
              style={({ pressed }) => [styles.card, pressed && { opacity: 0.7 }]}
              onPress={() => onSeleccionar(item.proyecto)}
            >
              <View style={styles.fila}>
                <Text style={styles.proyecto}>{item.proyecto.titulo}</Text>
                <View style={styles.badge}>
                  <Text style={styles.badgeTexto}>{porcentaje(item.afinidad)}%</Text>
                </View>
              </View>
              <Text style={styles.empresa}>🏢 {item.proyecto.razonSocialEmpresa}</Text>
              {item.habilidadesCoincidentes.length > 0 && (
                <Text style={styles.coincide}>
                  ✓ Coincide: {item.habilidadesCoincidentes.join(', ')}
                </Text>
              )}
              {item.habilidadesFaltantes.length > 0 && (
                <Text style={styles.falta}>
                  + Por reforzar: {item.habilidadesFaltantes.join(', ')}
                </Text>
              )}
            </Pressable>
          )}
          ListEmptyComponent={
            <Text style={styles.vacio}>
              Aún no hay recomendaciones. Agrega tus habilidades técnicas en tu perfil para recibirlas.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colors.text, paddingHorizontal: 16, paddingTop: 16 },
  subtitulo: { fontSize: 13, color: colors.muted, paddingHorizontal: 16, marginBottom: 8, marginTop: 4 },
  lista: { padding: 16, paddingTop: 8 },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  fila: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  proyecto: { flex: 1, fontSize: 16, fontWeight: '700', color: colors.text, marginRight: 8 },
  badge: { backgroundColor: colors.primary, borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeTexto: { color: '#fff', fontSize: 12, fontWeight: '700' },
  empresa: { fontSize: 13, color: colors.muted, marginTop: 6 },
  coincide: { fontSize: 12, color: colors.success, marginTop: 8 },
  falta: { fontSize: 12, color: colors.warning, marginTop: 4 },
  vacio: { textAlign: 'center', color: colors.muted, marginTop: 40, paddingHorizontal: 20 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  aviso: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 14 },
  error: { color: colors.danger, fontSize: 14, textAlign: 'center', marginBottom: 14 },
  reintentar: { backgroundColor: colors.primary, borderRadius: 12, paddingHorizontal: 22, paddingVertical: 10 },
  reintentarTexto: { color: '#fff', fontWeight: '600' },
});