import { Component, input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeviceKind } from '../../models/electrical';

/**
 * Icono SVG "realista simplificado" de un dispositivo eléctrico.
 * Se usa como elemento <g> para poder incrustarlo dentro de un <svg> padre
 * (Angular crea el host en el namespace SVG porque el selector es una etiqueta SVG).
 */
@Component({
  selector: 'g[appDeviceIcon]',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './device-icon.html',
})
export class DeviceIcon {
  kind = input.required<DeviceKind>();
  /** Punto de luz encendido */
  on = input(false);
  /** Estado visual del balancín (solo cosmético, ver circuit-board) */
  pressed = input(false);
}
