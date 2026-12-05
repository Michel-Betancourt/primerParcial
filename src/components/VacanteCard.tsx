import React from 'react';
import { View, Text, Pressable, Image, StyleSheet } from 'react-native';
import { colors } from '../theme';
import { Proyecto, tecnologias, lugaresDisponibles } from '../api/proyectos';

type Props = { proyecto: Proyecto; onPress: () => void };

export default function VacanteCard({ proyecto, onPress }: Props) {
  const lugares = lugaresDisponibles(proyecto);
  const color = lugares > 0 ? colors.success : colors.danger;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.cardPresionada]}
    >
      <View style={styles.cabecera}>
        <Image
          source={{
            uri: `https://ui-avatars.com/api/?name=${encodeURIComponent(
              proyecto.razonSocialEmpresa || 'Empresa',
            )}&background=1E5AA8&color=fff&size=128`,
          }}
          style={styles.logo}
        />
        <View style={styles.titulos}>
          <Text style={styles.proyecto}>{proyecto.titulo}</Text>
          <Text style={styles.empresa}>🏢 {proyecto.razonSocialEmpresa}</Text>
        </View>
        <View style={[styles.badge, { backgroundColor: color }]}>
          <Text style={styles.badgeTexto}>
            {lugares} {lugares === 1 ? 'lugar' : 'lugares'}
          </Text>
        </View>
      </View>

      <View style={styles.chips}>
        {tecnologias(proyecto).map((tec) => (
          <View key={tec} style={styles.chip}>
            <Text style={styles.chipTexto}>{tec}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.fecha}>📅 Publicado: {proyecto.fechaPublicacion}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardPresionada: { opacity: 0.7 },
  cabecera: { flexDirection: 'row', alignItems: 'flex-start' },
  logo: { width: 44, height: 44, borderRadius: 22, marginRight: 10 },
  titulos: { flex: 1, marginRight: 8 },
  proyecto: { fontSize: 16, fontWeight: '700', color: colors.text },
  empresa: { fontSize: 13, color: colors.muted, marginTop: 4 },
  badge: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  badgeTexto: { color: '#fff', fontSize: 11, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  chip: { backgroundColor: '#E8EEF9', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  chipTexto: { fontSize: 12, color: colors.primaryDark },
  fecha: { fontSize: 12, color: colors.muted, marginTop: 12 },
});