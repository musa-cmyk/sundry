import { tx } from 'sundry/tx';
import type { GenericCalcType } from './types';

const areaSphere: GenericCalcType = {
  icon: 'ph:sphere-duotone',
  keywords: ['geometry', 'radius', '3d'],
  path: 'area-sphere',
  formula: 'A = 4 * pi * r**2',
  presets: [],
  i18n: {
    name: 'number:sphereArea.title',
    description: 'number:sphereArea.description',
    shortDescription: 'number:sphereArea.shortDescription',
    longDescription: 'number:sphereArea.longDescription'
  },
  variables: [
    {
      name: 'A',
      title: tx("Area"),
      unit: 'mm2'
    },
    {
      name: 'r',
      title: tx("Radius"),
      formula: 'r = sqrt(A/pi) / 2',
      unit: 'mm',
      default: 1
    }
  ]
};

export default areaSphere;
