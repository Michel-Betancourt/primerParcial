import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  Pressable,
  ActivityIndicator,
  StyleSheet,
} from 'react-native';
import { colors } from '../theme';
import { login, Usuario } from '../api/auth';
import { ApiError } from '../api/client';

type Props = { onLogin: (usuario: Usuario) => void };

export default function LoginScreen({ onLogin }: Props) {
  const [correo, setCorreo] = useState('');
  const [password, setPassword] = useState('');
  const [cargando, setCargando] = useState(false);
  const [error, setError] = useState('');

  const entrar = async () => {
    if (correo.trim() === '' || password === '') {
      setError('Escribe tu correo y tu contraseña.');
      return;
    }
    setError('');
    setCargando(true);
    try {
      const usuario = await login(correo.trim(), password);
      onLogin(usuario);
    } catch (e) {
      if (e instanceof ApiError && (e.status === 401 || e.status === 403)) {
        setError('Correo o contraseña incorrectos.');
      } else {
        setError('No se pudo conectar con el servidor. Intenta de nuevo en un momento.');
      }
    } finally {
      setCargando(false);
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.titulo}>Residencias Profesionales</Text>
      <Text style={styles.subtitulo}>Inicia sesión para continuar</Text>

      <TextInput
        style={styles.input}
        placeholder="Correo"
        placeholderTextColor={colors.muted}
        autoCapitalize="none"
        keyboardType="email-address"
        value={correo}
        onChangeText={setCorreo}
      />
      <TextInput
        style={styles.input}
        placeholder="Contraseña"
        placeholderTextColor={colors.muted}
        secureTextEntry
        autoCapitalize="none"
        value={password}
        onChangeText={setPassword}
      />

      {error !== '' && <Text style={styles.error}>{error}</Text>}

      <Pressable
        style={[styles.boton, cargando && styles.botonOcupado]}
        onPress={entrar}
        disabled={cargando}
      >
        {cargando ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.botonTexto}>Entrar</Text>
        )}
      </Pressable>

      {cargando && (
        <Text style={styles.aviso}>
          La primera conexión puede tardar hasta un minuto mientras el servidor despierta.
        </Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    padding: 24,
    backgroundColor: colors.background,
  },
  titulo: { fontSize: 26, fontWeight: 'bold', color: colors.text, textAlign: 'center' },
  subtitulo: { fontSize: 14, color: colors.muted, textAlign: 'center', marginBottom: 28, marginTop: 6 },
  input: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.text,
    marginBottom: 12,
  },
  error: { color: colors.danger, fontSize: 13, marginBottom: 12 },
  boton: {
    backgroundColor: colors.primary,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  botonOcupado: { opacity: 0.7 },
  botonTexto: { color: '#fff', fontSize: 16, fontWeight: '700' },
  aviso: { fontSize: 12, color: colors.muted, textAlign: 'center', marginTop: 14 },
});