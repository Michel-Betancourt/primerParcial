import React, { useState } from 'react';
import { StatusBar, View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import DashboardScreen from './src/screens/DashboardScreen';
import VacantesScreen from './src/screens/VacantesScreen';
import DetalleVacanteScreen from './src/screens/DetalleVacanteScreen';
import LoginScreen from './src/screens/LoginScreen';
import TabBar from './src/components/TabBar';
import { Proyecto } from './src/api/proyectos';
import { Usuario } from './src/api/auth';
import { colors } from './src/theme';

type Pantalla = 'dashboard' | 'vacantes' | 'detalle';

export default function App() {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [pantalla, setPantalla] = useState<Pantalla>('dashboard');
  const [seleccionado, setSeleccionado] = useState<Proyecto | null>(null);

  const abrirDetalle = (proyecto: Proyecto) => {
    setSeleccionado(proyecto);
    setPantalla('detalle');
  };

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" />
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        {usuario === null ? (
          <LoginScreen onLogin={setUsuario} />
        ) : (
          <>
            <View style={{ flex: 1 }}>
              {pantalla === 'dashboard' && (
                <DashboardScreen onVerVacantes={() => setPantalla('vacantes')} />
              )}
              {pantalla === 'vacantes' && <VacantesScreen onSeleccionar={abrirDetalle} />}
              {pantalla === 'detalle' && seleccionado && (
                <DetalleVacanteScreen
                  proyecto={seleccionado}
                  onVolver={() => setPantalla('vacantes')}
                />
              )}
            </View>

            {pantalla !== 'detalle' && <TabBar activa={pantalla} onCambiar={setPantalla} />}
          </>
        )}
      </SafeAreaView>
    </SafeAreaProvider>
  );
}