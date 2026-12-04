
import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from 'react-native';

const API_URL = 'http://192.168.137.122:8000';

type Riego = {
  fecha_riego: string | null;
  horas_transcurridas: number | null;
  observaciones?: string;
  humedad: number | null;
  temperatura: number | null;
  luz: number | null;
  fecha_lectura: string | null;
};

export default function RiegoScreen() {
  const [ultimoRiego, setUltimoRiego] = useState<Riego | null>(null);
  const [cargando, setCargando] = useState(true);
  const [registrando, setRegistrando] = useState(false);
  const [actualizando, setActualizando] = useState(false);
  const [error, setError] = useState('');

  const obtenerUltimoRiego = useCallback(async () => {
    try {
      const respuesta = await fetch(`${API_URL}/ultimo-riego`);

      if (!respuesta.ok) {
        throw new Error('No se pudo consultar el ultimo riego');
      }

      const datos = await respuesta.json();

      setUltimoRiego(datos);
      setError('');
    } catch (e) {
      setError('No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
      setActualizando(false);
    }
  }, []);

  useEffect(() => {
    obtenerUltimoRiego();

    const intervalo = setInterval(obtenerUltimoRiego, 15000);

    return () => clearInterval(intervalo);
  }, [obtenerUltimoRiego]);

  const registrarRiego = () => {
    Alert.alert(
      'Registrar riego',
      '¿Confirmas que acabas de regar a HOSTA?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Si, registrar',
          onPress: async () => {
            try {
              setRegistrando(true);

              const respuesta = await fetch(
                `${API_URL}/registrar-riego`,
                {
                  method: 'POST',
                }
              );

              const resultado = await respuesta.json();

              if (!respuesta.ok) {
                throw new Error(
                  resultado.detail || 'No se pudo registrar el riego'
                );
              }

              await obtenerUltimoRiego();

              Alert.alert(
                '¡Riego registrado! 💧',
                `Humedad: ${resultado.humedad ?? '--'}\nTemperatura: ${resultado.temperatura ?? '--'} °C\nLuz: ${resultado.luz ?? '--'}\n\nLos valores quedaron asociados al registro del riego.`
              );
            } catch (e: any) {
              Alert.alert(
                'Error',
                e.message || 'No se pudo registrar el riego.'
              );
            } finally {
              setRegistrando(false);
            }
          },
        },
      ]
    );
  };

  const fechaFormateada = (fecha: string | null | undefined) => {
    if (!fecha) return 'Sin información';

    return new Date(fecha).toLocaleString('es-MX');
  };

  const mostrarValor = (valor: number | null | undefined) => {
    return valor !== null && valor !== undefined
      ? valor.toFixed(2)
      : '--';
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
            obtenerUltimoRiego();
          }}
          tintColor="#2E6848"
        />
      }
    >
      <Text style={styles.header}>Riego 💧</Text>

      <Text style={styles.subtitle}>
        Registro manual del cuidado de HOSTA
      </Text>

      <View style={styles.mainCard}>
        <Text style={styles.cardLabel}>CUIDADO DE TU PLANTA</Text>

        <Text style={styles.mainTitle}>
          ¿Regaste a HOSTA hoy?
        </Text>

        <Text style={styles.mainDescription}>
          Registra cada riego y conserva las condiciones ambientales
          de tu planta en ese momento.
        </Text>

        <Text style={styles.plantEmoji}>🪴</Text>
      </View>

      <View style={styles.lastWaterCard}>
        <Text style={styles.sectionTitle}>
          Último riego registrado
        </Text>

        {cargando ? (
          <ActivityIndicator color="#2E6848" size="large" />
        ) : error ? (
          <Text style={styles.error}>{error}</Text>
        ) : (
          <>
            <View style={styles.dateCircle}>
              <Text style={styles.dateEmoji}>💧</Text>
            </View>

            <Text style={styles.dateText}>
              {fechaFormateada(ultimoRiego?.fecha_riego)}
            </Text>

            <Text style={styles.dateDescription}>
              Fecha y hora del último riego
            </Text>

            <View style={styles.separator} />

            <Text style={styles.sectionTitle}>
              Condiciones de HOSTA al regar
            </Text>

            <View style={styles.sensorGrid}>
              <View style={styles.sensorCard}>
                <Text style={styles.sensorEmoji}>💧</Text>
                <Text style={styles.sensorLabel}>Humedad</Text>
                <Text style={styles.sensorValue}>
                  {mostrarValor(ultimoRiego?.humedad)}
                </Text>
              </View>

              <View style={styles.sensorCard}>
                <Text style={styles.sensorEmoji}>🌡️</Text>
                <Text style={styles.sensorLabel}>Temperatura</Text>
                <Text style={styles.sensorValue}>
                  {mostrarValor(ultimoRiego?.temperatura)} °C
                </Text>
              </View>

              <View style={styles.sensorCard}>
                <Text style={styles.sensorEmoji}>☀️</Text>
                <Text style={styles.sensorLabel}>Luz</Text>
                <Text style={styles.sensorValue}>
                  {mostrarValor(ultimoRiego?.luz)}
                </Text>
              </View>
            </View>

            <Text style={styles.readingDate}>
              Lectura capturada: {fechaFormateada(ultimoRiego?.fecha_lectura)}
            </Text>
          </>
        )}
      </View>

      <View style={styles.actionCard}>
        <Text style={styles.actionTitle}>
          Registrar un nuevo riego
        </Text>

        <Text style={styles.actionDescription}>
          Después de regar físicamente tu planta, presiona el botón
          para guardar el momento y la última lectura disponible.
        </Text>

        <TouchableOpacity
          style={[
            styles.button,
            registrando && styles.buttonDisabled,
          ]}
          onPress={registrarRiego}
          disabled={registrando}
          activeOpacity={0.8}
        >
          {registrando ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <Text style={styles.buttonText}>
              💧  Ya regué a HOSTA
            </Text>
          )}
        </TouchableOpacity>
      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>
          🧠 ¿Por qué registramos estos valores?
        </Text>

        <Text style={styles.infoText}>
          Las mediciones permiten conocer las condiciones de HOSTA
          al momento del riego y compararlas con las lecturas posteriores.
          El modelo Random Forest utiliza humedad, temperatura,
          iluminación y horas desde el último riego para generar
          sus diagnósticos.
        </Text>

        <Text style={styles.infoNote}>
          El riego es completamente manual. La aplicación únicamente
          registra información.
        </Text>
      </View>

      <Text style={styles.footer}>
        INVERNADERO INTELIGENTE · RIEGO MANUAL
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
    marginBottom: 22,
  },
  mainCard: {
    backgroundColor: '#2E6848',
    padding: 22,
    borderRadius: 22,
    marginBottom: 22,
  },
  cardLabel: {
    color: '#C4DEC8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  mainTitle: {
    color: '#FFFFFF',
    fontSize: 23,
    fontWeight: '800',
    marginTop: 14,
  },
  mainDescription: {
    color: '#E1EEE2',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
  },
  plantEmoji: {
    fontSize: 55,
    textAlign: 'center',
    marginTop: 15,
  },
  lastWaterCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 21,
    padding: 21,
    alignItems: 'center',
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },
  sectionTitle: {
    color: '#244B35',
    fontSize: 17,
    fontWeight: '800',
    marginBottom: 18,
    textAlign: 'center',
  },
  dateCircle: {
    width: 65,
    height: 65,
    borderRadius: 33,
    backgroundColor: '#E1F1E8',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dateEmoji: {
    fontSize: 30,
  },
  dateText: {
    color: '#315C3C',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 15,
    textAlign: 'center',
  },
  dateDescription: {
    color: '#829184',
    fontSize: 11,
    marginTop: 7,
  },
  separator: {
    height: 1,
    backgroundColor: '#E8EEE5',
    width: '100%',
    marginVertical: 22,
  },
  sensorGrid: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    gap: 8,
  },
  sensorCard: {
    flex: 1,
    backgroundColor: '#F2F7F0',
    borderRadius: 13,
    paddingVertical: 15,
    alignItems: 'center',
  },
  sensorEmoji: {
    fontSize: 22,
  },
  sensorLabel: {
    color: '#829184',
    fontSize: 10,
    marginTop: 7,
    textAlign: 'center',
  },
  sensorValue: {
    color: '#315C3C',
    fontSize: 14,
    fontWeight: '800',
    marginTop: 6,
    textAlign: 'center',
  },
  readingDate: {
    color: '#829184',
    fontSize: 10,
    marginTop: 17,
    textAlign: 'center',
  },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 21,
    padding: 21,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },
  actionTitle: {
    color: '#244B35',
    fontSize: 17,
    fontWeight: '800',
  },
  actionDescription: {
    color: '#829184',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
  },
  button: {
    backgroundColor: '#2E6848',
    paddingVertical: 16,
    borderRadius: 15,
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '800',
  },
  infoCard: {
    backgroundColor: '#E8F1E5',
    borderRadius: 19,
    padding: 19,
  },
  infoTitle: {
    color: '#315C3C',
    fontSize: 15,
    fontWeight: '800',
  },
  infoText: {
    color: '#607665',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 10,
  },
  infoNote: {
    color: '#66856B',
    fontSize: 11,
    lineHeight: 18,
    marginTop: 12,
    fontWeight: '600',
  },
  error: {
    color: '#B04444',
    textAlign: 'center',
    fontSize: 12,
  },
  footer: {
    textAlign: 'center',
    color: '#9BAA9B',
    fontSize: 9,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 27,
  },
});