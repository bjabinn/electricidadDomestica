export type WireColor = 'fase' | 'neutro' | 'tierra' | 'retorno' | 'viajero1' | 'viajero2';

export const WIRE_COLOR_HEX: Record<WireColor, string> = {
  fase: '#8b4a1f', // marrón
  neutro: '#1f5fd9', // azul
  tierra: '#3a9b3a', // verde-amarillo (representado en verde)
  retorno: '#1a1a1a', // negro
  viajero1: '#7a3fa0', // violeta
  viajero2: '#9a9a9a', // gris
};

export const WIRE_COLOR_LABEL: Record<WireColor, string> = {
  fase: 'Fase (marrón)',
  neutro: 'Neutro (azul)',
  tierra: 'Tierra (verde-amarillo)',
  retorno: 'Retorno a punto de luz (negro)',
  viajero1: 'Conductor viajero 1 (violeta)',
  viajero2: 'Conductor viajero 2 (gris)',
};

export type DeviceKind =
  | 'caja-registro'
  | 'interruptor-simple'
  | 'conmutador'
  | 'cruzamiento'
  | 'punto-luz'
  | 'enchufe';

export interface Terminal {
  id: string;
  label: string;
  color: WireColor;
}

/**
 * Posición real en la sala: x = distancia a lo largo de la pared derecha,
 * z = distancia a lo largo de la pared izquierda, y = altura desde el suelo.
 * Un dispositivo "en la pared izquierda" tiene x=0; "en la pared derecha", z=0;
 * uno flotando en el techo (el punto de luz) tiene x,z > 0 e y = altura del techo.
 */
export interface Pos3 {
  x: number;
  z: number;
  y: number;
}

export interface DeviceSpec {
  id: string;
  kind: DeviceKind;
  label: string;
  /** Texto explicativo mostrado en el panel "¿Cómo está cableado?" */
  explicacion: string;
  terminals: Terminal[];
  /** Si true, al hacer clic en el dispositivo (una vez cableado) se conmuta la luz */
  interactive: boolean;
  pos: Pos3;
  /** Dibuja un cabo de tierra decorativo (sin conexión real en este montaje) */
  decorativeGround?: boolean;
}

/**
 * Un punto de conexión clicable, para el ejercicio de cableado.
 * Vive en la fila horizontal de terminales del dispositivo: dx es el desplazamiento
 * a lo largo de esa fila (a favor de la pared del dispositivo), en las mismas
 * unidades que Pos3. Un dx que "mira" hacia el dispositivo vecino acerca ambos
 * terminales en pantalla.
 */
export interface TerminalPoint {
  /** Identificador único dentro del circuito */
  key: string;
  deviceId: string;
  dx: number;
  color: WireColor;
}

/** Un cable que el usuario debe tender entre dos terminales */
export interface WireConnection {
  id: string;
  from: string; // TerminalPoint.key
  to: string; // TerminalPoint.key
  color: WireColor;
  /** Puntos intermedios (en coordenadas de sala) por los que pasa el cable entre from y to */
  waypoints?: Pos3[];
}

export interface CircuitSpec {
  id: string;
  title: string;
  description: string;
  devices: DeviceSpec[];
  canvas: { width: number; height: number };
  /** Origen (en píxeles de pantalla) de la esquina de la sala donde se unen ambas paredes y el suelo */
  origin: { x: number; y: number };
  /** Dimensiones de la sala en las mismas unidades que Pos3 */
  room: { width: number; depth: number; height: number };
  terminalPoints: TerminalPoint[];
  connections: WireConnection[];
}
