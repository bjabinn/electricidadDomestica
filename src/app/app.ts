import { Component, WritableSignal, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CIRCUITS } from './data/circuits';
import { CircuitSpec, DeviceSpec, WIRE_COLOR_HEX, WIRE_COLOR_LABEL, WireColor } from './models/electrical';
import { CircuitBoard } from './components/circuit-board/circuit-board';
import { DeviceZoom } from './components/device-zoom/device-zoom';

interface CircuitState {
  spec: CircuitSpec;
  lightOn: WritableSignal<boolean>;
}

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, CircuitBoard, DeviceZoom],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  readonly circuits: CircuitState[] = CIRCUITS.map((spec) => ({ spec, lightOn: signal(false) }));

  readonly legend: WireColor[] = ['fase', 'neutro', 'tierra', 'retorno', 'viajero1', 'viajero2'];
  readonly hex = WIRE_COLOR_HEX;
  readonly colorLabel = WIRE_COLOR_LABEL;

  selectedDevice = signal<DeviceSpec | null>(null);

  onInfoRequested(device: DeviceSpec): void {
    this.selectedDevice.set(device);
  }

  onTogglePower(circuit: CircuitState): void {
    circuit.lightOn.set(!circuit.lightOn());
  }

  onWiringReset(circuit: CircuitState): void {
    circuit.lightOn.set(false);
  }

  closeZoom(): void {
    this.selectedDevice.set(null);
  }
}
