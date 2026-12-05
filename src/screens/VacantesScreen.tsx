import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { colors } from '../theme';
import {
  Proyecto,
  listarProyectosDisponibles,
  tecnologias,
  lugaresDisponibles,
} from '../api/proyectos';
import VacanteCard from '../components/VacanteCard';

type Props = { onSeleccionar: (proyecto: Proyecto) => void };

const filtros = ['Todas', 'Con cupo'];

export default function VacantesScreen({ onSeleccionar }: Props) {
  const [proyectos, setProyectos] = useState<Proyecto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtro, setFiltro] = useState('Todas');

  const cargar = useCallback(async (esRefresco: boolean) => {
    if (esRefresco) {
      setRefrescando(true);
    } else {
      setCargando(true);
    }
    setError('');
    try {
      setProyectos(await listarProyectosDisponibles());
    } catch {
      setError('No se pudieron cargar las vacantes. Revisa tu conexión e intenta de nuevo.');
    } finally {
      setCargando(false);
      setRefrescando(false);
    }
  }, []);

  useEffect(() => {
    cargar(false);
  }, [cargar]);

  const texto = busqueda.trim().toLowerCase();
  const resultados = proyectos.filter((p) => {
    const coincideCupo = filtro === 'Todas' || lugaresDisponibles(p) > 0;
    const coincideTexto =
      texto === '' ||
      p.titulo.toLowerCase().includes(texto) ||
      (p.razonSocialEmpresa ?? '').toLowerCase().includes(texto) ||
      tecnologias(p).some((t) => t.toLowerCase().includes(texto));
    return coincideCupo && coincideTexto;
  });

  return (
    <View style={styles.container}>
      <View style={styles.superior}>
        <Text style={styles.titulo}>Vacantes disponibles</Text>
        <TextInput
          style={styles.busqueda}
          placeholder="🔍  Buscar por proyecto, empresa o tecnología"
          placeholderTextColor={colors.muted}
          value={busqueda}
          onChangeText={setBusqueda}
        />
        <View style={styles.filtros}>
          {filtros.map((f) => (
            <Pressable
              key={f}
              onPress={() => setFiltro(f)}
              style={[styles.filtro, filtro === f && styles.filtroActivo]}
            >
              <Text style={[styles.filtroTexto, filtro === f && styles.filtroTextoActivo]}>
                {f}
              </Text>
            </Pressable>
          ))}
        </View>
      </View>

      {cargando ? (
        <View style={styles.centro}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.aviso}>
            Cargando vacantes... la primera vez puede tardar hasta un minuto.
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
          data={resultados}
          keyExtractor={(item) => String(item.idProyecto)}
          contentContainerStyle={styles.lista}
          refreshing={refrescando}
          onRefresh={() => cargar(true)}
          renderItem={({ item }) => (
            <VacanteCard proyecto={item} onPress={() => onSeleccionar(item)} />
          )}
          ListEmptyComponent={
            <Text style={styles.vacio}>No se encontraron vacantes con esos criterios.</Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  superior: { padding: 16, paddingBottom: 8 },
  titulo: { fontSize: 22, fontWeight: 'bold', color: colors.text, marginBottom: 12 },
  busqueda: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 14,
    color: colors.text,
  },
  filtros: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  filtro: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
  filtroActivo: { backgroundColor: colors.primary, borderColor: colors.primary },
  filtroTexto: { fontSize: 13, color: colors.text },
  filtroTextoActivo: { color: '#fff', fontWeight: '600' },
  lista: { padding: 16, paddingTop: 8 },
  vacio: { textAlign: 'center', color: colors.muted, marginTop: 40 },
  centro: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24 },
  aviso: { color: colors.muted, fontSize: 13, textAlign: 'center', marginTop: 14 },
  error: { color: colors.danger, fontSize: 14, textAlign: 'center', marginBottom: 14 },
  reintentar: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingHorizontal: 22,
    paddingVertical: 10,
  },
  reintentarTexto: { color: '#fff', fontWeight: '600' },
});