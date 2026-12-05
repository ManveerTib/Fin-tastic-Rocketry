export interface ViewSpec {
  id: string;
  code: string;
  label: string;
  short: string;
  /** Camera azimuth around the vertical axis (deg, 0 = looking at the side) and elevation. */
  az: number;
  el: number;
  ortho: boolean;
}

/** The five selectable technical views. Edit here to add or re-aim views. */
export const VIEWS: readonly ViewSpec[] = [
  { id: 'iso-front', code: 'ISO 01', label: 'FRONT ISOMETRIC', short: 'Front iso', az: 40, el: 28, ortho: false },
  { id: 'low', code: 'ISO 02', label: 'LOW ANGLE', short: 'Low angle', az: 58, el: -14, ortho: false },
  { id: 'iso-rear', code: 'ISO 03', label: 'REAR ISOMETRIC', short: 'Rear iso', az: -42, el: 24, ortho: false },
  { id: 'ortho-side', code: 'ORTHO 01', label: 'ORTHOGRAPHIC SIDE', short: 'Side', az: 0, el: 0, ortho: true },
  { id: 'ortho-front', code: 'ORTHO 02', label: 'ORTHOGRAPHIC FRONT', short: 'Front', az: 90, el: 0, ortho: true },
];
