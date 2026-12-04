
import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';

const API_URL = 'http://192.168.137.122:8000';

type Lectura = {
  id: number;
  humedad: number;
  temperatura: number;
  luz: number;
  latencia: number;
  prediccion: string | null;
  horas_desde_riego: number | null;
  fecha_registro: string;
};

export default function SensoresScreen() {
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const obtenerLecturas = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/lecturas`);

        if (!respuesta.ok) {
          throw new Error('No se pudieron obtener las lecturas');
        }

        const datos: Lectura[] = await respuesta.json();

        if (datos.length > 0) {
          setLectura(datos[0]);
          setError('');
        } else {
          setError('Todavía no hay lecturas registradas');
        }
      } catch (e) {
        setError('No se pudo conectar con el servidor');
      } finally {
        setCargando(false);
      }
    };

    obtenerLecturas();

    const intervalo = setInterval(obtenerLecturas, 3000);

    return () => clearInterval(intervalo);
  }, []);

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Monitoreo 🌱</Text>
      <Text style={styles.subtitle}>
        Variables ambientales de HOSTA
      </Text>

      <View style={styles.connectionCard}>
        <View style={styles.connectionDot} />
        <Text style={styles.connectionText}>
          {error ? 'Sin conexión' : 'Actualización automática cada 3 segundos'}
        </Text>
      </View>

      {cargando ? (
        <ActivityIndicator size="large" color="#2E6848" />
      ) : error && !lectura ? (
        <Text style={styles.error}>{error}</Text>
      ) : lectura ? (
        <>
          <Text style={styles.sectionTitle}>Lecturas actuales</Text>

          <View style={styles.card}>
            <Text style={styles.icon}>💧</Text>
            <Text style={styles.name}>Humedad del sustrato</Text>
            <Text style={styles.value}>{lectura.humedad.toFixed(0)}</Text>
            <Text style={styles.unit}>Valor analógico del sensor</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.icon}>🌡️</Text>
            <Text style={styles.name}>Temperatura</Text>
            <Text style={styles.value}>{lectura.temperatura.toFixed(2)} °C</Text>
            <Text style={styles.unit}>Sensor LM35</Text>
          </View>

          <View style={styles.card}>
            <Text style={styles.icon}>☀️</Text>
            <Text style={styles.name}>Iluminación</Text>
            <Text style={styles.value}>{lectura.luz.toFixed(0)}</Text>
            <Text style={styles.unit}>Valor analógico del sensor</Text>
          </View>

          <View style={styles.extraCard}>
            <Text style={styles.extraTitle}>Información de telemetría</Text>

            <View style={styles.row}>
              <Text style={styles.extraLabel}>Latencia</Text>
              <Text style={styles.extraValue}>{lectura.latencia} ms</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.extraLabel}>Secuencia</Text>
              <Text style={styles.extraValue}>{lectura.id}</Text>
            </View>

            <View style={styles.row}>
              <Text style={styles.extraLabel}>Último registro</Text>
              <Text style={styles.extraValue}>
                {new Date(lectura.fecha_registro).toLocaleString('es-MX')}
              </Text>
            </View>
          </View>
        </>
      ) : null}

      <Text style={styles.footer}>INVERNADERO INTELIGENTE · IoT</Text>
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
    marginBottom: 22,
  },
  connectionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#E5F1E4',
    padding: 14,
    borderRadius: 14,
    marginBottom: 25,
  },
  connectionDot: {
    width: 9,
    height: 9,
    borderRadius: 5,
    backgroundColor: '#4B9B59',
    marginRight: 9,
  },
  connectionText: {
    color: '#315C3C',
    fontSize: 12,
    fontWeight: '600',
  },
  sectionTitle: {
    color: '#244B35',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 15,
  },
  card: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 20,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },
  icon: {
    fontSize: 25,
  },
  name: {
    color: '#718174',
    fontSize: 13,
    marginTop: 12,
  },
  value: {
    color: '#244B35',
    fontSize: 30,
    fontWeight: '800',
    marginTop: 5,
  },
  unit: {
    color: '#9AA69A',
    fontSize: 11,
    marginTop: 4,
  },
  extraCard: {
    backgroundColor: '#E8F1E5',
    padding: 19,
    borderRadius: 19,
    marginTop: 8,
  },
  extraTitle: {
    color: '#315C3C',
    fontSize: 15,
    fontWeight: '800',
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 12,
  },
  extraLabel: {
    color: '#718174',
    fontSize: 12,
    flex: 1,
  },
  extraValue: {
    color: '#315C3C',
    fontSize: 12,
    fontWeight: '700',
    flex: 1,
    textAlign: 'right',
  },
  error: {
    color: '#B04444',
    textAlign: 'center',
    marginTop: 30,
  },
  footer: {
    textAlign: 'center',
    color: '#9BAA9B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.5,
    marginTop: 28,
  },
});
