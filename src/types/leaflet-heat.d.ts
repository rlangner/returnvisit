import 'leaflet';

declare module 'leaflet' {
  export interface HeatMapOptions {
    minOpacity?: number;
    maxZoom?: number;
    max?: number;
    radius?: number;
    blur?: number;
    gradient?: Record<number, string>;
  }

  export type HeatLatLngTuple = [number, number, number?];

  export class HeatLayer extends Layer {
    setOptions(options: HeatMapOptions): this;
    addLatLng(latlng: HeatLatLngTuple): this;
    setLatLngs(latlngs: HeatLatLngTuple[]): this;
    redraw(): this;
  }

  export function heatLayer(
    latlngs: HeatLatLngTuple[],
    options?: HeatMapOptions
  ): HeatLayer;
}
