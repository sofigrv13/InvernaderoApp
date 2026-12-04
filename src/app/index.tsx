
import { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  View,
  StatusBar,
} from 'react-native';

const API_URL = 'http://192.168.137.122:8000';

type EstadoESP32 = {
  estado: string;
  en_linea: boolean;
  segundos_desde_ultima_lectura: number | null;
  ultima_lectura: string | null;
};

type Lectura = {
  humedad: number | null;
  temperatura: number | null;
  luz: number | null;
  prediccion: string | null;
  fecha_registro: string | null;
};

export default function HomeScreen() {

  const [estado, setEstado] = useState('cargando');
  const [lectura, setLectura] = useState<Lectura | null>(null);
  const [ultimaLectura, setUltimaLectura] = useState<string | null>(null);
  const [errorServidor, setErrorServidor] = useState(false);

  useEffect(() => {

    const consultarDatos = async () => {

      try {

        const [respuestaEstado, respuestaLecturas] = await Promise.all([
          fetch(`${API_URL}/estado`),
          fetch(`${API_URL}/lecturas`)
        ]);

        if (!respuestaEstado.ok || !respuestaLecturas.ok) {
          throw new Error('Error al consultar el backend');
        }

        const datosEstado: EstadoESP32 = await respuestaEstado.json();
        const datosLecturas: Lectura[] = await respuestaLecturas.json();

        setEstado(datosEstado.estado);
        setUltimaLectura(datosEstado.ultima_lectura);
        setErrorServidor(false);

        if (datosEstado.en_linea && datosLecturas.length > 0) {
          setLectura(datosLecturas[0]);
        } else {
          setLectura(null);
        }

      } catch (error) {

        console.log('Error consultando el backend:', error);

        setEstado('servidor_error');
        setLectura(null);
        setErrorServidor(true);

      }

    };

    consultarDatos();

    const intervalo = setInterval(consultarDatos, 3000);

    return () => clearInterval(intervalo);

  }, []);

  const conectado = estado === 'en_linea';
  const sinDatos = estado === 'sin_datos';

  const ultimaFecha = ultimaLectura
    ? new Date(ultimaLectura).toLocaleString('es-MX')
    : null;

  const estadoGeneral = errorServidor
    ? 'Servidor no disponible'
    : conectado
      ? (lectura?.prediccion || 'Monitoreo activo')
      : sinDatos
        ? 'Esperando lecturas'
        : 'ESP32 desconectada';

  const descripcionGeneral = errorServidor
    ? 'No se pudo establecer comunicacion con el backend. Verifica que el servidor este funcionando.'
    : conectado
      ? 'Los sensores estan enviando informacion actualizada de tu planta.'
      : sinDatos
        ? 'Todavia no se han recibido lecturas de los sensores.'
        : 'No se reciben datos recientes de la ESP32. Los valores se actualizaran cuando vuelva a conectarse.'
          + (ultimaFecha ? ` Ultima lectura: ${ultimaFecha}` : '');

  const textoConexion = errorServidor
    ? 'Error de comunicacion'
    : conectado
      ? 'ESP32 conectada'
      : sinDatos
        ? 'Sin datos registrados'
        : 'Sin conexion';

  const colorConexion = conectado
    ? '#B9E7A9'
    : '#FFB3A7';

  const colorEtiqueta = conectado
    ? '#477B5B'
    : '#A34E43';

  const mostrarValor = (valor: number | null | undefined) => {
    if (!conectado || valor === null || valor === undefined) {
      return '--';
    }

    return Number(valor).toFixed(1);
  };

  const normalizarDiagnostico = (diagnostico: string) => {
    return diagnostico
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '');
  };

  const obtenerRecomendacion = () => {

    const diagnostico = lectura?.prediccion
      ? normalizarDiagnostico(lectura.prediccion)
      : '';

    if (diagnostico.includes('estres hidrico')) {
      return {
        icono: '🥀',
        titulo: 'ESTRES HIDRICO',
        mensaje: 'HOSTA detecto que tu planta podria necesitar agua.',
        recomendacion: [
          'Revisa la humedad del sustrato.',
          'Si el sustrato esta seco, realiza un riego.',
          'Continua monitoreando la hidratacion.'
        ],
        fondo: '#FCE8E6',
        color: '#A94343',
        etiqueta: 'ALERTA'
      };
    }

    if (diagnostico.includes('exceso de agua')) {
      return {
        icono: '💧',
        titulo: 'EXCESO DE AGUA',
        mensaje: 'Se detectaron condiciones de exceso de agua en el sustrato.',
        recomendacion: [
          'Evita realizar nuevos riegos.',
          'Permite que el sustrato drene correctamente.',
          'Continua monitoreando la humedad.'
        ],
        fondo: '#E5EFF8',
        color: '#38658A',
        etiqueta: 'PRECAUCION'
      };
    }

    if (diagnostico.includes('golpe de calor')) {
      return {
        icono: '🌡️',
        titulo: 'GOLPE DE CALOR',
        mensaje: 'La temperatura puede estar afectando las condiciones de tu planta.',
        recomendacion: [
          'Evita la exposicion directa al sol.',
          'Busca un lugar fresco y ventilado.',
          'Comprueba la humedad antes de realizar un riego.'
        ],
        fondo: '#FFF0D9',
        color: '#A96516',
        etiqueta: 'ALERTA'
      };
    }

    if (diagnostico.includes('hidratacion optima')) {
      return {
        icono: '🌿',
        titulo: 'HIDRATACION OPTIMA',
        mensaje: '¡Tu planta se encuentra en buenas condiciones!',
        recomendacion: [
          'Mantén las condiciones actuales.',
          'Continua monitoreando los sensores.',
          'Evita realizar riegos innecesarios.'
        ],
        fondo: '#E5F1E4',
        color: '#315C3C',
        etiqueta: 'ESTADO SALUDABLE'
      };
    }

    return {
      icono: '🧠',
      titulo: 'ANALIZANDO CONDICIONES',
      mensaje: 'HOSTA esta evaluando el estado de tu planta.',
      recomendacion: [
        'Continua monitoreando las lecturas.'
      ],
      fondo: '#E8F1E5',
      color: '#315C3C',
      etiqueta: 'EN ANALISIS'
    };
  };

  const alerta = obtenerRecomendacion();

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >

      <StatusBar barStyle="dark-content" />

      <View style={styles.header}>
        <View>
          <Text style={styles.greeting}>MI INVERNADERO</Text>
          <Text style={styles.title}>Hola, HOSTA 🌱</Text>
          <Text style={styles.subtitle}>
            Monitoreo inteligente de tu planta
          </Text>
        </View>

        <View style={styles.statusCircle}>
          <Text style={styles.statusEmoji}>🌿</Text>
        </View>
      </View>

      <View style={styles.mainCard}>

        <Text style={styles.cardLabel}>ESTADO GENERAL</Text>

        <Text style={styles.mainStatus}>
          {estado === 'cargando' ? 'Consultando sistema...' : estadoGeneral}
        </Text>

        <Text style={styles.mainDescription}>
          {estado === 'cargando'
            ? 'Conectando con el sistema de monitoreo.'
            : descripcionGeneral}
        </Text>

        <View style={[styles.statusTag, { backgroundColor: colorEtiqueta }]}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: colorConexion }
            ]}
          />

          <Text style={styles.statusTagText}>
            {estado === 'cargando' ? 'Verificando conexion...' : textoConexion}
          </Text>
        </View>

      </View>

      {conectado && lectura?.prediccion && (
        <View style={[styles.alertCard, { backgroundColor: alerta.fondo }]}>

          <View style={styles.alertHeader}>
            <Text style={styles.alertIcon}>{alerta.icono}</Text>

            <View style={styles.alertHeading}>
              <Text style={[styles.alertLabel, { color: alerta.color }]}>
                {alerta.etiqueta}
              </Text>

              <Text style={[styles.alertTitle, { color: alerta.color }]}>
                {alerta.titulo}
              </Text>
            </View>
          </View>

          <Text style={[styles.alertMessage, { color: alerta.color }]}>
            {alerta.mensaje}
          </Text>

          <View style={styles.recommendationDivider} />

          <Text style={[styles.recommendationTitle, { color: alerta.color }]}>
            💡 RECOMENDACIONES DE HOSTA
          </Text>

          {alerta.recomendacion.map((item, index) => (
            <View key={index} style={styles.recommendationRow}>
              <Text style={[styles.recommendationBullet, { color: alerta.color }]}>
                •
              </Text>
              <Text style={[styles.recommendationText, { color: alerta.color }]}>
                {item}
              </Text>
            </View>
          ))}

        </View>
      )}

      {!conectado && (
        <View style={styles.waitingCard}>
          <Text style={styles.waitingTitle}>🌱 Alertas inteligentes</Text>
          <Text style={styles.waitingText}>
            Cuando HOSTA reciba nuevas lecturas de los sensores,
            mostrara aqui el diagnostico y las recomendaciones
            correspondientes a tu planta.
          </Text>
        </View>
      )}

      <Text style={styles.sectionTitle}>Variables ambientales</Text>

      <Text style={styles.sectionSubtitle}>
        {conectado
          ? 'Ultimas mediciones de tus sensores'
          : 'Esperando datos actualizados de los sensores'}
      </Text>

      <View style={styles.sensorGrid}>

        <View style={styles.sensorCard}>
          <Text style={styles.sensorIcon}>💧</Text>
          <Text style={styles.sensorName}>Humedad</Text>
          <Text style={styles.sensorValue}>
            {mostrarValor(lectura?.humedad)}
          </Text>
          <Text style={styles.sensorUnit}>Valor del sensor</Text>
        </View>

        <View style={styles.sensorCard}>
          <Text style={styles.sensorIcon}>🌡️</Text>
          <Text style={styles.sensorName}>Temperatura</Text>
          <Text style={styles.sensorValue}>
            {mostrarValor(lectura?.temperatura)}
          </Text>
          <Text style={styles.sensorUnit}>°C</Text>
        </View>

        <View style={styles.sensorCard}>
          <Text style={styles.sensorIcon}>☀️</Text>
          <Text style={styles.sensorName}>Iluminacion</Text>
          <Text style={styles.sensorValue}>
            {mostrarValor(lectura?.luz)}
          </Text>
          <Text style={styles.sensorUnit}>Valor del sensor</Text>
        </View>

        <View style={styles.sensorCard}>
          <Text style={styles.sensorIcon}>🧠</Text>
          <Text style={styles.sensorName}>Diagnostico</Text>
          <Text style={styles.diagnosisValue}>
            {conectado
              ? lectura?.prediccion || 'Pendiente'
              : 'Pendiente'}
          </Text>
          <Text style={styles.sensorUnit}>Random Forest</Text>
        </View>

      </View>

      <View style={styles.infoCard}>
        <Text style={styles.infoTitle}>💚 Cuidado de HOSTA</Text>
        <Text style={styles.infoText}>
          Tu invernadero monitorea las condiciones ambientales y utiliza
          inteligencia artificial para evaluar el estado de hidratacion
          de tu planta.
        </Text>
      </View>

      <Text style={styles.footer}>
        INVERNADERO INTELIGENTE · IoT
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
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 25,
  },

  greeting: {
    color: '#66856B',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 2,
  },

  title: {
    color: '#244B35',
    fontSize: 29,
    fontWeight: '800',
    marginTop: 7,
  },

  subtitle: {
    color: '#829184',
    fontSize: 13,
    marginTop: 5,
  },

  statusCircle: {
    width: 55,
    height: 55,
    borderRadius: 28,
    backgroundColor: '#E1EFDF',
    justifyContent: 'center',
    alignItems: 'center',
  },

  statusEmoji: {
    fontSize: 27,
  },

  mainCard: {
    backgroundColor: '#2E6848',
    borderRadius: 24,
    padding: 23,
    marginBottom: 22,
  },

  cardLabel: {
    color: '#C4DEC8',
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.5,
  },

  mainStatus: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    marginTop: 13,
  },

  mainDescription: {
    color: '#E1EEE2',
    fontSize: 13,
    lineHeight: 20,
    marginTop: 9,
  },

  statusTag: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingVertical: 9,
    paddingHorizontal: 12,
    borderRadius: 20,
    marginTop: 20,
  },

  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },

  statusTagText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: '700',
  },

  alertCard: {
    borderRadius: 21,
    padding: 20,
    marginBottom: 27,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },

  alertHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },

  alertIcon: {
    fontSize: 32,
  },

  alertHeading: {
    flex: 1,
  },

  alertLabel: {
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 1.3,
  },

  alertTitle: {
    fontSize: 18,
    fontWeight: '800',
    marginTop: 4,
  },

  alertMessage: {
    fontSize: 13,
    lineHeight: 20,
    marginTop: 16,
  },

  recommendationDivider: {
    height: 1,
    backgroundColor: 'rgba(0,0,0,0.10)',
    marginVertical: 17,
  },

  recommendationTitle: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginBottom: 12,
  },

  recommendationRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 9,
    gap: 8,
  },

  recommendationBullet: {
    fontSize: 16,
    fontWeight: '800',
  },

  recommendationText: {
    flex: 1,
    fontSize: 12,
    lineHeight: 19,
  },

  waitingCard: {
    backgroundColor: '#E8F1E5',
    borderRadius: 19,
    padding: 19,
    marginBottom: 27,
  },

  waitingTitle: {
    color: '#315C3C',
    fontSize: 15,
    fontWeight: '800',
  },

  waitingText: {
    color: '#607665',
    fontSize: 12,
    lineHeight: 20,
    marginTop: 9,
  },

  sectionTitle: {
    color: '#244B35',
    fontSize: 20,
    fontWeight: '800',
  },

  sectionSubtitle: {
    color: '#829184',
    fontSize: 12,
    marginTop: 5,
    marginBottom: 16,
  },

  sensorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
  },

  sensorCard: {
    backgroundColor: '#FFFFFF',
    width: '48%',
    minHeight: 145,
    borderRadius: 19,
    padding: 16,
    borderWidth: 1,
    borderColor: '#E8EEE5',
  },

  sensorIcon: {
    fontSize: 23,
  },

  sensorName: {
    color: '#718174',
    fontSize: 12,
    marginTop: 12,
  },

  sensorValue: {
    color: '#244B35',
    fontSize: 27,
    fontWeight: '800',
    marginTop: 5,
  },

  sensorUnit: {
    color: '#9AA69A',
    fontSize: 10,
    marginTop: 3,
  },

  diagnosisValue: {
    color: '#B18B42',
    fontSize: 16,
    fontWeight: '800',
    marginTop: 9,
  },

  infoCard: {
    backgroundColor: '#E8F1E5',
    borderRadius: 19,
    padding: 19,
    marginTop: 25,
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
    marginTop: 9,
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
