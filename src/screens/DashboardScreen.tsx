import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  StyleSheet,
} from 'react-native';
import { colors } from '../theme';
import { Alumno, miPerfil } from '../api/alumnos';
import { Postulacion, misPostulaciones } from '../api/postulaciones';
import PerfilScreen from './PerfilScreen';

type Props = {
  onVerVacantes: () => void;
  onCerrarSesion: () => void;
};

const textoResidencia = {
  PENDIENTE: 'Buscando proyecto',
  EN_PROCESO: 'Residencia en proceso',
  FINALIZADA: 'Residencia finalizada',
};
const iconoResidencia = { PENDIENTE: '🔎', EN_PROCESO: '🛠️', FINALIZADA: '🎓' };
const textoEstado = {
  EN_REVISION: 'En revisión',
  ACEPTADO: 'Aceptada',
  RECHAZADO: 'Rechazada',
};

export default function DashboardScreen({ onVerVacantes, onCerrarSesion }: Props) {
  const [perfil, setPerfil] = useState<Alumno | null>(null);
  const [postulaciones, setPostulaciones] = useState<Postulacion[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');
  const [verPerfil, setVerPerfil] = useState(false);

  const cargar = useCallback(async (esRefresco: boolean) => {
    if (esRefresco) {
      setRefrescando(true);
    } else {
      setCargando(true);
    }
    setError('');
    try {
      const [p, lista] = await Promise.all([miPerfil(), misPostulaciones()]);
      setPerfil(p);
      setPostulaciones([...lista].sort((a, b) => b.idPostulacion - a.idPostulacion));
    } catch {
      setError('No se pudieron cargar tus datos. Desliza hacia abajo para reintentar.');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar(false);
  }, [cargar]);

  if (verPerfil && perfil) {
    return (
      <PerfilScreen
        perfil={perfil}
        onVolver={() => {
          setVerPerfil(false);
          cargar(true);
        }}
      />
    );
  }

  const nombre = perfil ? perfil.nombreCompleto.split(' ')[0] : 'Estudiante';
  const enRevision = postulaciones.filter((p) => p.estado === 'EN_REVISION').length;
  const recientes = postulaciones.slice(0, 3);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl refreshing={refrescando} onRefresh={() => cargar(true)} />
      }
    >
      <View style={styles.header}>
        <View style={styles.headerFila}>
          <Text style={styles.saludo}>¡Hola, {nombre}! 👋</Text>
          {perfil && (
            <Pressable onPress={() => setVerPerfil(true)} style={styles.botonHeader}>
              <Text style={styles.botonHeaderTexto}>Perfil</Text>
            </Pressable>
          )}
          <Pressable onPress={onCerrarSesion} style={styles.botonHeader}>
            <Text style={styles.botonHeaderTexto}>Salir</Text>
          </Pressable>
        </View>
        <Text style={styles.subtitulo}>
          {perfil ? `${perfil.carrera} · Semestre ${perfil.semestre}` : 'Residencias profesionales'}
        </Text>
      </View>

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Text style={styles.seccion}>Tu estado actual</Text>
      {cargando ? (
        <ActivityIndicator size="large" color={colors.primary} style={{ marginVertical: 30 }} />
      ) : (
        <View style={styles.fila}>
          <View style={[styles.indicador, { borderTopColor: colors.warning }]}>
            <Text style={styles.indicadorValor}>
              {perfil ? iconoResidencia[perfil.estadoResidencia] : '—'}
            </Text>
            <Text style={styles.indicadorTexto}>
              {perfil ? textoResidencia[perfil.estadoResidencia] : 'Sin datos'}
            </Text>
          </View>
          <View style={[styles.indicador, { borderTopColor: colors.danger }]}>
            <Text style={styles.indicadorValor}>{enRevision}</Text>
            <Text style={styles.indicadorTexto}>En revisión</Text>
          </View>
          <View style={[styles.indicador, { borderTopColor: colors.success }]}>
            <Text style={styles.indicadorValor}>{postulaciones.length}</Text>
            <Text style={styles.indicadorTexto}>Postulaciones</Text>
          </View>
        </View>
      )}

      <Pressable style={styles.boton} onPress={onVerVacantes}>
        <Text style={styles.botonTexto}>Explorar vacantes</Text>
      </Pressable>

      <Text style={styles.seccion}>Notificaciones recientes</Text>
      {!cargando && recientes.length === 0 && (
        <Text style={styles.vacio}>
          Aún no tienes notificaciones. Cuando te postules a una vacante, verás aquí su estado.
        </Text>
      )}
      {recientes.map((p) => (
        <View key={p.idPostulacion} style={styles.aviso}>
          <View style={styles.avisoCabecera}>
            <Text style={styles.avisoTitulo}>{p.tituloProyecto}</Text>
            <Text style={styles.avisoFecha}>{p.fechaSolicitud}</Text>
          </View>
          <Text style={styles.avisoDetalle}>
            Postulación {textoEstado[p.estado].toLowerCase()}
            {p.comentariosEmpresa ? ` · ${p.comentariosEmpresa}` : ''}
          </Text>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: 16, paddingBottom: 32 },
  header: {
    backgroundColor: colors.primary,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
  },
  headerFila: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  saludo: { flex: 1, fontSize: 22, fontWeight: 'bold', color: '#fff' },
  botonHeader: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  botonHeaderTexto: { color: '#fff', fontSize: 13, fontWeight: '600' },
  subtitulo: { fontSize: 14, color: '#DCE6F5', marginTop: 4 },
  error: { color: colors.danger, fontSize: 13, marginBottom: 12 },
  seccion: { fontSize: 18, fontWeight: '600', color: colors.text, marginBottom: 12 },
  fila: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  indicador: {
    flex: 1,
    backgroundColor: colors.card,
    borderRadius: 12,
    borderTopWidth: 4,
    padding: 12,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 100,
  },
  indicadorValor: { fontSize: 26, fontWeight: 'bold', color: colors.text },
  indicadorTexto: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 4 },
  boton: {
    backgroundColor: colors.primaryDark,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 24,
  },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '600' },
  vacio: { color: colors.muted, fontSize: 13 },
  aviso: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: 14,
    marginBottom: 10,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  avisoCabecera: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
  avisoTitulo: { flex: 1, fontSize: 15, fontWeight: '600', color: colors.text, marginRight: 8 },
  avisoFecha: { fontSize: 12, color: colors.muted },
  avisoDetalle: { fontSize: 13, color: colors.muted, marginTop: 4 },
});