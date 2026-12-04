import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CircuitSpec, DeviceSpec, Pos3, WIRE_COLOR_HEX, WIRE_COLOR_LABEL, WireColor } from '../../models/electrical';
import { project } from '../../models/iso';
import { DeviceIcon } from '../device-icon/device-icon';

const COS30 = Math.cos(Math.PI / 6);
const SIN30 = Math.sin(Math.PI / 6);
/**
 * Tamaño al que se dibujan los dispositivos sobre el plano isométrico. Cuanto más baja,
 * más hay que separar los terminales entre sí para que no se toquen (ver dx en los datos
 * del circuito) — y esa separación puede acabar saliéndose del propio icono si la escala
 * es demasiado pequeña para el número de terminales que hay que alojar.
 */
const ICON_SCALE = 0.8;
/** Caída (en unidades locales del icono) de la fila de terminales bajo el centro del dispositivo. */
const ROW_DY = 16;
/** Dónde arranca/termina el cabo de tierra decorativo, en unidades locales del icono. */
const GROUND_FROM = -36;
const GROUND_TO = -54;

type Wall = 'left' | 'right' | 'float';

@Component({
  selector: 'app-circuit-board',
  standalone: true,
  imports: [CommonModule, DeviceIcon],
  templateUrl: './circuit-board.html',
  styleUrl: './circuit-board.scss',
})
export class CircuitBoard {
  @Input({ required: true }) circuit!: CircuitSpec;
  @Input() lightOn = false;
  @Output() togglePower = new EventEmitter<void>();
  @Output() wiringReset = new EventEmitter<void>();
  @Output() infoRequested = new EventEmitter<DeviceSpec>();

  // shortcut: el balancín solo refleja el último clic de ESE interruptor, no la
  // posición física real (que dependería de todo el circuito). Si se necesita la
  // posición exacta, habría que modelar el estado de cada interruptor por separado.
  private pressed = signal<Set<string>>(new Set());

  completed = signal<Set<string>>(new Set());
  armed = signal<string | null>(null);
  invalid = signal<string | null>(null);

  dev(id: string): DeviceSpec {
    return this.circuit.devices.find((d) => d.id === id)!;
  }

  isPressed(id: string): boolean {
    return this.pressed().has(id);
  }

  color(c: WireColor): string {
    return WIRE_COLOR_HEX[c];
  }

  colorLabel(c: WireColor): string {
    return WIRE_COLOR_LABEL[c];
  }

  screen(p: Pos3): { x: number; y: number } {
    return project(p, this.circuit.origin);
  }

  /** Polígono (atributo "points") de una cara plana de la sala, dados sus vértices 3D */
  facePoints(corners: Pos3[]): string {
    return corners.map((c) => this.screen(c)).map(({ x, y }) => `${x},${y}`).join(' ');
  }

  roomFaces() {
    const { width, depth, height } = this.circuit.room;
    return {
      floor: this.facePoints([
        { x: 0, z: 0, y: 0 },
        { x: width, z: 0, y: 0 },
        { x: width, z: depth, y: 0 },
        { x: 0, z: depth, y: 0 },
      ]),
      wallLeft: this.facePoints([
        { x: 0, z: 0, y: 0 },
        { x: 0, z: depth, y: 0 },
        { x: 0, z: depth, y: height },
        { x: 0, z: 0, y: height },
      ]),
      wallRight: this.facePoints([
        { x: 0, z: 0, y: 0 },
        { x: width, z: 0, y: 0 },
        { x: width, z: 0, y: height },
        { x: 0, z: 0, y: height },
      ]),
    };
  }

  /** En qué superficie se apoya el dispositivo: pared izquierda (x=0), derecha (z=0) o flotando (techo). */
  private wallOf(d: DeviceSpec): Wall {
    if (d.pos.x === 0) return 'left';
    if (d.pos.z === 0) return 'right';
    return 'float';
  }

  /**
   * Traduce un punto local del dispositivo (lx = a lo largo de su fila de
   * terminales, ly = hacia abajo) a pantalla, aplicando el mismo cizallamiento
   * isométrico que su pared (o sin cizallar, si flota en el techo).
   */
  private localToScreen(d: DeviceSpec, lx: number, ly: number): { x: number; y: number } {
    const s = this.screen(d.pos);
    const wall = this.wallOf(d);
    if (wall === 'left') {
      return { x: s.x - lx * COS30 * ICON_SCALE, y: s.y + lx * SIN30 * ICON_SCALE + ly * ICON_SCALE };
    }
    if (wall === 'right') {
      return { x: s.x + lx * COS30 * ICON_SCALE, y: s.y + lx * SIN30 * ICON_SCALE + ly * ICON_SCALE };
    }
    return { x: s.x + lx * ICON_SCALE, y: s.y + ly * ICON_SCALE };
  }

  /** Matriz/transform que apoya el icono del dispositivo, ya en su tamaño reducido, sobre su superficie. */
  deviceTransform(d: DeviceSpec): string {
    const s = this.screen(d.pos);
    const wall = this.wallOf(d);
    if (wall === 'left') {
      return `matrix(${-COS30 * ICON_SCALE},${SIN30 * ICON_SCALE},0,${ICON_SCALE},${s.x},${s.y})`;
    }
    if (wall === 'right') {
      return `matrix(${COS30 * ICON_SCALE},${SIN30 * ICON_SCALE},0,${ICON_SCALE},${s.x},${s.y})`;
    }
    return `translate(${s.x},${s.y}) scale(${ICON_SCALE})`;
  }

  infoBtnPos(d: DeviceSpec): { x: number; y: number } {
    return this.localToScreen(d, 24, -30);
  }

  labelPos(d: DeviceSpec): { x: number; y: number } {
    return this.localToScreen(d, 0, 46);
  }

  groundStubPath(d: DeviceSpec): string {
    const a = this.localToScreen(d, 0, GROUND_FROM);
    const b = this.localToScreen(d, 0, GROUND_TO);
    return `M${a.x},${a.y} L${b.x},${b.y}`;
  }

  groundSymbolPos(d: DeviceSpec): { x: number; y: number } {
    return this.localToScreen(d, 0, GROUND_TO);
  }

  terminalScreen(key: string): { x: number; y: number } {
    const t = this.circuit.terminalPoints.find((tp) => tp.key === key)!;
    return this.localToScreen(this.dev(t.deviceId), t.dx, ROW_DY);
  }

  connectionPath(id: string): string {
    const c = this.circuit.connections.find((x) => x.id === id)!;
    const points = [
      this.terminalScreen(c.from),
      ...(c.waypoints ?? []).map((w) => this.screen(w)),
      this.terminalScreen(c.to),
    ];
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x},${p.y}`).join(' ');
  }

  isConnectionDone(id: string): boolean {
    return this.completed().has(id);
  }

  wiringComplete(): boolean {
    return this.completed().size === this.circuit.connections.length;
  }

  terminalClass(key: string): string {
    if (this.invalid() === key) return 'terminal invalid';
    if (this.armed() === key) return 'terminal armed';
    const done = this.circuit.connections.some(
      (c) => this.isConnectionDone(c.id) && (c.from === key || c.to === key),
    );
    return done ? 'terminal done' : 'terminal';
  }

  onTerminalClick(key: string): void {
    const current = this.armed();
    if (current === key) {
      this.armed.set(null);
      return;
    }
    if (current === null) {
      this.armed.set(key);
      return;
    }
    const match = this.circuit.connections.find(
      (c) => (c.from === current && c.to === key) || (c.from === key && c.to === current),
    );
    if (match && !this.isConnectionDone(match.id)) {
      this.completed.update((s) => new Set(s).add(match.id));
    } else {
      this.invalid.set(key);
      setTimeout(() => this.invalid.set(null), 400);
    }
    this.armed.set(null);
  }

  onTerminalDoubleClick(key: string): void {
    const conn = this.circuit.connections.find(
      (c) => (c.from === key || c.to === key) && this.isConnectionDone(c.id),
    );
    if (!conn) return;
    this.completed.update((s) => {
      const next = new Set(s);
      next.delete(conn.id);
      return next;
    });
    this.armed.set(null);
  }

  onDeviceClick(device: DeviceSpec): void {
    if (!device.interactive || !this.wiringComplete()) {
      return;
    }
    const next = new Set(this.pressed());
    next.has(device.id) ? next.delete(device.id) : next.add(device.id);
    this.pressed.set(next);
    this.togglePower.emit();
  }

  onInfoClick(device: DeviceSpec, event: Event): void {
    event.stopPropagation();
    this.infoRequested.emit(device);
  }

  resetWiring(): void {
    this.completed.set(new Set());
    this.armed.set(null);
    this.pressed.set(new Set());
    this.wiringReset.emit();
  }
}
