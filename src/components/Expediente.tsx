import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, Pressable, ActivityIndicator, StyleSheet } from 'react-native';
import { pick, types, isErrorWithCode, errorCodes } from '@react-native-documents/picker';
import { colors } from '../theme';
import { ApiError } from '../api/client';
import {
  Documento,
  TipoDocumento,
  documentosDePostulacion,
  subirDocumento,
} from '../api/documentos';

const tipos: { clave: TipoDocumento; etiqueta: string }[] = [
  { clave: 'ANTEPROYECTO', etiqueta: 'Anteproyecto' },
  { clave: 'REPORTE_BIMESTRAL', etiqueta: 'Reporte bimestral' },
  { clave: 'REPORTE_FINAL', etiqueta: 'Reporte final' },
];

export default function Expediente({ idPostulacion }: { idPostulacion: number }) {
  const [docs, setDocs] = useState<Documento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [subiendo, setSubiendo] = useState<TipoDocumento | null>(null);
  const [error, setError] = useState('');

  const cargar = useCallback(async () => {
    try {
      setDocs(await documentosDePostulacion(idPostulacion));
    } catch {
      setError('No se pudo cargar el expediente.');
    } finally {
      setCargando(false);
    }
  }, [idPostulacion]);

  useEffect(() => {
    cargar();
  }, [cargar]);

  const subir = async (tipo: TipoDocumento) => {
    setError('');
    try {
      const [archivo] = await pick({ type: [types.pdf], allowMultiSelection: false });
      setSubiendo(tipo);
      await subirDocumento(idPostulacion, tipo, {
        uri: archivo.uri,
        name: archivo.name ?? `${tipo}.pdf`,
        type: archivo.type ?? 'application/pdf',
      });
      await cargar();
    } catch (e) {
      if (isErrorWithCode(e) && e.code === errorCodes.OPERATION_CANCELED) {
        return;
      }
      setError(e instanceof ApiError ? e.message : 'No se pudo subir el archivo.');
    } finally {
      setSubiendo(null);
    }
  };

  return (
    <View style={styles.caja}>
      <Text style={styles.titulo}>📁 Expediente</Text>
      {cargando ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        tipos.map((t) => {
          const doc = docs.find((d) => d.tipoDocumento === t.clave);
          return (
            <View key={t.clave} style={styles.fila}>
              <View style={{ flex: 1 }}>
                <Text style={styles.etiqueta}>{t.etiqueta}</Text>
                <Text style={styles.estado}>
                  {doc
                    ? `${doc.estadoAprobacion ? 'Aprobado ✓' : 'En revisión'} · ${doc.nombreArchivo}`
                    : 'Pendiente de subir'}
                </Text>
              </View>
              <Pressable
                style={[styles.boton, subiendo !== null && { opacity: 0.6 }]}
                disabled={subiendo !== null}
                onPress={() => subir(t.clave)}
              >
                {subiendo === t.clave ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.botonTexto}>{doc ? 'Reemplazar' : 'Subir PDF'}</Text>
                )}
              </Pressable>
            </View>
          );
        })
      )}
      {error !== '' && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  caja: { marginTop: 12, paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.border },
  titulo: { fontSize: 14, fontWeight: '700', color: colors.text, marginBottom: 8 },
  fila: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  etiqueta: { fontSize: 13, fontWeight: '600', color: colors.text },
  estado: { fontSize: 12, color: colors.muted, marginTop: 2 },
  boton: {
    backgroundColor: colors.primary,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
    minWidth: 92,
    alignItems: 'center',
  },
  botonTexto: { color: '#fff', fontSize: 12, fontWeight: '600' },
  error: { color: colors.danger, fontSize: 12, marginTop: 4 },
});