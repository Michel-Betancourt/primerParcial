import React, { useCallback, useEffect, useState } from 'react';
import Expediente from '../components/Expediente';
import {
  View,
  Text,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { colors } from '../theme';
import { Postulacion, misPostulaciones } from '../api/postulaciones';

const textoEstado = {
  EN_REVISION: 'En revisión',
  ACEPTADO: 'Aceptada',
  RECHAZADO: 'Rechazada',
};
const colorEstado = {
  EN_REVISION: colors.warning,
  ACEPTADO: colors.success,
  RECHAZADO: colors.danger,
};

export default function PostulacionesScreen() {
  const [lista, setLista] = useState<Postulacion[]>([]);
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
      const datos = await misPostulaciones();
      setLista([...datos].sort((a, b) => b.idPostulacion - a.idPostulacion));
    } catch {
      setError('No se pudieron cargar tus postulaciones.');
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
      <Text style={styles.titulo}>Mis postulaciones</Text>

      {cargando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={colors.primary} />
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
          keyExtractor={(item) => String(item.idPostulacion)}
          contentContainerStyle={styles.lista}
          refreshing={refrescando}
          onRefresh={() => cargar(true)}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.fila}>
                <Text style={styles.proyecto}>{item.tituloProyecto}</Text>
                <View style={[styles.badge, { backgroundColor: colorEstado[item.estado] }]}>
                  <Text style={styles.badgeTexto}>{textoEstado[item.estado]}</Text>
                </View>
              </View>
              <Text style={styles.empresa}>🏢 {item.razonSocialEmpresa}</Text>
              <Text style={styles.fecha}>📅 Enviada: {item.fechaSolicitud}</Text>
              {!!item.comentariosEmpresa && (
                <Text style={styles.comentario}>💬 {item.comentariosEmpresa}</Text>
              )}
              {item.estado === 'ACEPTADO' && <Expediente idPostulacion={item.idPostulacion} />}
            </View>
          )}
          ListEmptyComponent={
            <Text style={styles.vacio}>
              Aún no tienes postulaciones. Explora las vacantes y postúlate a la que te interese.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colors.text, padding: 16, paddingBottom: 8 },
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
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeTexto: { color: '#fff', fontSize: 11, fontWeight: '600' },
  empresa: { fontSize: 13, color: colors.muted, marginTop: 6 },
  fecha: { fontSize: 12, color: colors.muted, marginTop: 6 },
  comentario: { fontSize: 13, color: colors.text, marginTop: 8 },
  vacio: { textAlign: 'center', color: colors.muted, marginTop: 40, paddingHorizontal: 20 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  error: { color: colors.danger, fontSize: 14, textAlign: 'center', marginBottom: 14 },
  reintentar: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  reintentarTexto: { color: '#fff', fontWeight: '600' },
});