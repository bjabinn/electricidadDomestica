import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DeviceSpec, WIRE_COLOR_HEX, WIRE_COLOR_LABEL } from '../../models/electrical';
import { DeviceIcon } from '../device-icon/device-icon';

@Component({
  selector: 'app-device-zoom',
  standalone: true,
  imports: [CommonModule, DeviceIcon],
  templateUrl: './device-zoom.html',
  styleUrl: './device-zoom.scss',
})
export class DeviceZoom {
  @Input() device: DeviceSpec | null = null;
  @Output() closed = new EventEmitter<void>();

  readonly hex = WIRE_COLOR_HEX;
  readonly label = WIRE_COLOR_LABEL;
}
