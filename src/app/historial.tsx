
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';

const API_URL = 'http://192.168.137.122:8000';

type Lectura = {
  id: number;
  humedad: number;
  temperatura: number;
  luz: number;
  latencia: number;
  prediccion: string | null;
  fecha_registro: string;
};

export default function HistorialScreen() {
  const [lecturas, setLecturas] = useState<Lectura[]>([]);
  const [cargando, setCargando] = useState(true);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const obtenerHistorial = async () => {
    try {
      const respuesta = await fetch(`${API_URL}/lecturas`);

      if (!respuesta.ok) {
        throw new Error('Error al consultar el historial');
      }

      const datos: Lectura[] = await respuesta.json();

      setLecturas(datos);
      setError('');
    } catch (e) {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  };

  useEffect(() => {
    obtenerHistorial();

    const intervalo = setInterval(obtenerHistorial, 10000);

    return () => clearInterval(intervalo);
  }, []);

  const diagnosticoColor = (prediccion: string | null) => {
    const texto = (prediccion || '').toLowerCase();

    if (texto.includes('optima')) return '#2E6848';
    if (texto.includes('estres')) return '#B07827';
    if (texto.includes('exceso')) return '#367A9B';
    if (texto.includes('calor')) return '#B64C35';

    return '#777777';
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={actualizando}
          onRefresh={() => {
            setActualizando(true);
            obtenerHistorial();
          }}
          tintColor="#2E6848"
        />
      }
    >
      <Text style={styles.header}>Historial 📊</Text>

      <Text style={styles.subtitle}>
        Registro de las condiciones ambientales de HOSTA
      </Text>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryLabel}>LECTURAS REGISTRADAS</Text>
        <Text style={styles.summaryValue}>{lecturas.length}</Text>
        <Text style={styles.summaryDescription}>
          Registros recibidos desde el ESP32
        </Text>
      </View>

      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Últimas mediciones</Text>
        <Text style={styles.sectionSubtitle}>Actualización cada 10 segundos</Text>
      </View>

      {cargando ? (
        <ActivityIndicator
          size="large"
          color="#2E6848"
          style={styles.loader}
        />
      ) : error ? (
        <Text style={styles.error}>{error}</Text>
      ) : lecturas.length === 0 ? (
        <Text style={styles.empty}>Todavía no hay registros.</Text>
      ) : (
        lecturas.slice(0, 30).map((lectura) => (
          <View key={lectura.id} style={styles.recordCard}>
            <View style={styles.recordHeader}>
              <Text style={styles.recordId}>
                Registro #{lectura.id}
              </Text>

              <View
                style={[
                  styles.diagnosisBadge,
                  {
                    backgroundColor: diagnosticoColor(lectura.prediccion),
                  },
                ]}
              >
                <Text style={styles.diagnosisText}>
                  {lectura.prediccion || 'Sin diagnóstico'}
                </Text>
              </View>
            </View>

            <View style={styles.measurements}>
              <View style={styles.measurement}>
                <Text style={styles.measurementIcon}>💧</Text>
                <Text style={styles.measurementValue}>
                  {lectura.humedad.toFixed(0)}
                </Text>
                <Text style={styles.measurementLabel}>Humedad</Text>
              </View>

              <View style={styles.measurement}>
                <Text style={styles.measurementIcon}>🌡️</Text>
                <Text style={styles.measurementValue}>
                  {lectura.temperatura.toFixed(2)}°
                </Text>
                <Text style={styles.measurementLabel}>Temperatura</Text>
              </View>

              <View style={styles.measurement}>
                <Text style={styles.measurementIcon}>☀️</Text>
                <Text style={styles.measurementValue}>
                  {lectura.luz.toFixed(0)}
                </Text>
                <Text style={styles.measurementLabel}>Iluminación</Text>
              </View>
            </View>

            <View style={styles.recordFooter}>
              <Text style={styles.dateText}>
                {new Date(lectura.fecha_registro).toLocaleString('es-MX')}
              </Text>

              <Text style={styles.latencyText}>
                {lectura.latencia} ms
              </Text>
            </View>
          </View>
        ))
      )}

      <Text style={styles.footer}>
        INVERNADERO INTELIGENTE · HISTORIAL IoT
      </Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F4F8F2',
  },
  content: {
    padding: 22,
    paddingTop: 65,
    paddingBottom: 35,
  },
  header: {
    fontSize: 29,
    fontWeight: '800',
    color: '#244B35',
  },
  subtitle: {
    fontSize: 13,
    color: '#829184',
    marginTop: 6,
    marginBottom: 23,
  },
  summaryCard: {
    backgroundColor: '#2E6848',
    padding: 22,
    borderRadius: 21,
    marginBottom: 28,
  },
  summaryLabel: {
    color: '#C4DEC8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  summaryValue: {
    color: '#FFFFFF',
    fontSize: 38,
    fontWeight: '800',
    marginTop: 8,
  },
  summaryDescription: {
    color: '#E1EEE2',
    fontSize: 12,
    marginTop: 3,
  },
  sectionHeader: {
    marginBottom: 15,
  },
  sectionTitle: {
    color: '#244B35',
    fontSize: 19,
    fontWeight: '800',
  },
  sectionSubtitle: {
    color: '#829184',
    fontSize: 11,
    marginTop: 5,
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 19,
    padding: 17,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },
  recordHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
    marginBottom: 17,
  },
  recordId: {
    color: '#315C3C',
    fontSize: 13,
    fontWeight: '800',
  },
  diagnosisBadge: {
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderRadius: 12,
    maxWidth: '65%',
  },
  diagnosisText: {
    color: '#FFFFFF',
    fontSize: 9,
    fontWeight: '700',
  },
  measurements: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  measurement: {
    alignItems: 'center',
    flex: 1,
  },
  measurementIcon: {
    fontSize: 19,
  },
  measurementValue: {
    color: '#244B35',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 7,
  },
  measurementLabel: {
    color: '#829184',
    fontSize: 10,
    marginTop: 4,
  },
  recordFooter: {
    borderTopWidth: 1,
    borderTopColor: '#EDF1EB',
    marginTop: 16,
    paddingTop: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  dateText: {
    color: '#829184',
    fontSize: 9,
    flex: 1,
  },
  latencyText: {
    color: '#66856B',
    fontSize: 10,
    fontWeight: '700',
  },
  loader: {
    marginTop: 35,
  },
  error: {
    color: '#B04444',
    textAlign: 'center',
    marginTop: 30,
  },
  empty: {
    color: '#829184',
    textAlign: 'center',
    marginTop: 30,
  },
  footer: {
    textAlign: 'center',
    color: '#9BAA9B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 25,
  },
});
