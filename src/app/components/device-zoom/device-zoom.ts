import { Component, EventEmitter, Input, Output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeviceSpec, Terminal, WIRE_COLOR_HEX, WIRE_COLOR_LABEL } from '../../models/electrical';
import { DeviceIcon } from '../device-icon/device-icon';

@Component({
  selector: 'app-device-zoom',
  standalone: true,
  imports: [CommonModule, DeviceIcon],
  templateUrl: './device-zoom.html',
  styleUrl: './device-zoom.scss',
})
export class DeviceZoom {
  private _device: DeviceSpec | null = null;

  @Input() set device(d: DeviceSpec | null) {
    this._device = d;
    this.mechOn.set(false); // cada dispositivo abre el esquema en su posición de reposo
  }
  get device(): DeviceSpec | null {
    return this._device;
  }

  @Output() closed = new EventEmitter<void>();

  readonly hex = WIRE_COLOR_HEX;
  readonly label = WIRE_COLOR_LABEL;

  /** Estado del mecanismo del esquema interactivo: puramente demostrativo, no ligado al cableado real */
  readonly mechOn = signal(false);

  toggleMech(): void {
    this.mechOn.update((v) => !v);
  }

  hasMechanism(kind: string): boolean {
    return kind === 'interruptor-simple' || kind === 'conmutador' || kind === 'cruzamiento';
  }

  comun(terminals: Terminal[]): Terminal {
    return terminals.find((t) => t.color !== 'viajero1' && t.color !== 'viajero2')!;
  }

  viajero1(terminals: Terminal[]): Terminal {
    return terminals.find((t) => t.color === 'viajero1')!;
  }

  viajero2(terminals: Terminal[]): Terminal {
    return terminals.find((t) => t.color === 'viajero2')!;
  }
}
