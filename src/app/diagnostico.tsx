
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

function obtenerDiagnostico(prediccion: string | null) {
  const texto = (prediccion || '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '');

  if (texto.includes('hidratacion optima')) {
    return {
      titulo: 'Hidratación óptima',
      emoji: '🌿',
      color: '#2E6848',
      fondo: '#E3F1E4',
      descripcion:
        'Las condiciones registradas corresponden a un estado de hidratación óptimo para HOSTA.',
      recomendacion:
        'Continúa monitoreando las condiciones de tu planta y conserva un seguimiento regular.',
    };
  }

  if (texto.includes('estres hidrico')) {
    return {
      titulo: 'Estrés hídrico',
      emoji: '🥀',
      color: '#B07827',
      fondo: '#FFF1D9',
      descripcion:
        'El modelo identifica condiciones asociadas con estrés hídrico en la planta.',
      recomendacion:
        'Revisa la humedad del sustrato y considera si es necesario regar HOSTA.',
    };
  }

  if (texto.includes('exceso de agua')) {
    return {
      titulo: 'Exceso de agua',
      emoji: '💧',
      color: '#367A9B',
      fondo: '#E1F1F8',
      descripcion:
        'El modelo identifica condiciones asociadas con exceso de agua.',
      recomendacion:
        'Revisa la humedad del sustrato y evita agregar más agua hasta evaluar sus condiciones.',
    };
  }

  if (texto.includes('golpe de calor')) {
    return {
      titulo: 'Golpe de calor',
      emoji: '☀️',
      color: '#B64C35',
      fondo: '#FCE9E3',
      descripcion:
        'El modelo identifica condiciones asociadas con estrés por calor.',
      recomendacion:
        'Revisa la temperatura y las condiciones de exposición de HOSTA.',
    };
  }

  return {
    titulo: 'Sin diagnóstico',
    emoji: '🔎',
    color: '#777777',
    fondo: '#EEEEEE',
    descripcion:
      'Todavía no hay un diagnóstico disponible para esta lectura.',
    recomendacion:
      'Espera nuevas mediciones y verifica que el sistema esté recibiendo datos.',
  };
}

export default function DiagnosticoScreen() {
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const obtenerLecturas = async () => {
      try {
        const respuesta = await fetch(`${API_URL}/lecturas`);

        if (!respuesta.ok) {
          throw new Error('Error al consultar el servidor');
        }

        const datos: Lectura[] = await respuesta.json();

        if (datos.length > 0) {
          setLectura(datos[0]);
          setError('');
        } else {
          setLectura(null);
          setError('Todavía no existen lecturas registradas.');
        }
      } catch (e) {
        setError('No se pudo conectar con el servidor.');
      } finally {
        setCargando(false);
      }
    };

    obtenerLecturas();

    const intervalo = setInterval(obtenerLecturas, 3000);

    return () => clearInterval(intervalo);
  }, []);

  const diagnostico = obtenerDiagnostico(lectura?.prediccion ?? null);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.header}>Diagnóstico 🧠</Text>

      <Text style={styles.subtitle}>
        Análisis inteligente del estado de HOSTA
      </Text>

      <View style={styles.modelCard}>
        <Text style={styles.modelTitle}>MODELO DE MACHINE LEARNING</Text>
        <Text style={styles.modelName}>Random Forest</Text>
        <Text style={styles.modelDescription}>
          Clasificación del estado de la planta a partir de las variables
          ambientales y el tiempo transcurrido desde el último riego.
        </Text>
      </View>

      {cargando ? (
        <ActivityIndicator
          size="large"
          color="#2E6848"
          style={styles.loader}
        />
      ) : error && !lectura ? (
        <Text style={styles.error}>{error}</Text>
      ) : lectura ? (
        <>
          <Text style={styles.sectionTitle}>Resultado del análisis</Text>

          <View
            style={[
              styles.resultCard,
              { backgroundColor: diagnostico.fondo },
            ]}
          >
            <Text style={styles.resultEmoji}>{diagnostico.emoji}</Text>

            <Text style={styles.resultLabel}>DIAGNÓSTICO ACTUAL</Text>

            <Text
              style={[
                styles.resultTitle,
                { color: diagnostico.color },
              ]}
            >
              {diagnostico.titulo}
            </Text>

            <Text style={styles.resultDescription}>
              {diagnostico.descripcion}
            </Text>
          </View>

          <View style={styles.recommendationCard}>
            <Text style={styles.recommendationTitle}>
              💚 Recomendación
            </Text>

            <Text style={styles.recommendationText}>
              {diagnostico.recomendacion}
            </Text>
          </View>

          <Text style={styles.sectionTitle}>Datos utilizados</Text>

          <View style={styles.dataCard}>
            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>💧 Humedad</Text>
              <Text style={styles.dataValue}>
                {lectura.humedad.toFixed(0)}
              </Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>🌡️ Temperatura</Text>
              <Text style={styles.dataValue}>
                {lectura.temperatura.toFixed(2)} °C
              </Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>☀️ Iluminación</Text>
              <Text style={styles.dataValue}>
                {lectura.luz.toFixed(0)}
              </Text>
            </View>

            <View style={styles.separator} />

            <View style={styles.dataRow}>
              <Text style={styles.dataLabel}>⏱️ Tiempo desde riego</Text>
              <Text style={styles.dataValue}>
                {lectura.horas_desde_riego !== null
                  ? `${lectura.horas_desde_riego.toFixed(1)} horas`
                  : 'Sin registro'}
              </Text>
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoTitle}>Sobre el diagnóstico</Text>
            <Text style={styles.infoText}>
              Este resultado corresponde a la predicción almacenada por
              el backend para la última lectura recibida. El modelo utiliza
              cuatro variables de entrada para realizar su clasificación.
            </Text>
          </View>

          <Text style={styles.updateText}>
            Último registro: {new Date(lectura.fecha_registro).toLocaleString('es-MX')}
          </Text>
        </>
      ) : null}

      <Text style={styles.footer}>
        INVERNADERO INTELIGENTE · RANDOM FOREST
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
  modelCard: {
    backgroundColor: '#2E6848',
    padding: 21,
    borderRadius: 20,
    marginBottom: 27,
  },
  modelTitle: {
    color: '#C4DEC8',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  modelName: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 10,
  },
  modelDescription: {
    color: '#E1EEE2',
    fontSize: 12,
    lineHeight: 19,
    marginTop: 9,
  },
  sectionTitle: {
    color: '#244B35',
    fontSize: 19,
    fontWeight: '800',
    marginBottom: 14,
    marginTop: 5,
  },
  resultCard: {
    borderRadius: 22,
    padding: 23,
    alignItems: 'center',
    marginBottom: 17,
  },
  resultEmoji: {
    fontSize: 48,
    marginBottom: 13,
  },
  resultLabel: {
    color: '#718174',
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  resultTitle: {
    fontSize: 25,
    fontWeight: '800',
    textAlign: 'center',
    marginTop: 9,
  },
  resultDescription: {
    color: '#607665',
    fontSize: 13,
    textAlign: 'center',
    lineHeight: 20,
    marginTop: 12,
  },
  recommendationCard: {
    backgroundColor: '#FFFFFF',
    padding: 19,
    borderRadius: 19,
    marginBottom: 27,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },
  recommendationTitle: {
    color: '#315C3C',
    fontSize: 15,
    fontWeight: '800',
  },
  recommendationText: {
    color: '#718174',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
  },
  dataCard: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 19,
    marginBottom: 22,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },
  dataRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    gap: 10,
  },
  dataLabel: {
    color: '#718174',
    fontSize: 12,
    flex: 1,
  },
  dataValue: {
    color: '#244B35',
    fontSize: 13,
    fontWeight: '800',
  },
  separator: {
    height: 1,
    backgroundColor: '#EDF1EB',
  },
  infoCard: {
    backgroundColor: '#E8F1E5',
    padding: 18,
    borderRadius: 18,
  },
  infoTitle: {
    color: '#315C3C',
    fontSize: 14,
    fontWeight: '800',
  },
  infoText: {
    color: '#607665',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 8,
  },
  updateText: {
    color: '#829184',
    fontSize: 10,
    textAlign: 'center',
    marginTop: 18,
  },
  loader: {
    marginTop: 40,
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
    letterSpacing: 1.2,
    marginTop: 28,
  },
});
