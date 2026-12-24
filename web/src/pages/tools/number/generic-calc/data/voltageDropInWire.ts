import { tx } from 'sundry/tx';
import type { GenericCalcType } from './types';
import material_electrical_properties from '../../../../../datatables/data/material_electrical_properties';
import wire_gauge from '../../../../../datatables/data/wire_gauge';

const voltageDropInWire: GenericCalcType = {
  icon: 'simple-icons:wire',
  keywords: ['awg', 'gauge', 'resistivity', 'conductor'],
  path: 'cable-voltage-drop',
  formula: 'x = (((p * L) / (A/10**6) ) *2) * I',
  i18n: {
    name: 'number:voltageDropInWire.title',
    description: 'number:voltageDropInWire.description',
    shortDescription: 'number:voltageDropInWire.shortDescription',
    longDescription: 'number:voltageDropInWire.longDescription'
  },
  presets: [
    {
      title: tx("Material"),
      source: material_electrical_properties,
      default: 'Copper',
      bind: {
        p: 'resistivity_20c'
      }
    },

    {
      title: tx("Wire Gauge"),
      source: wire_gauge,
      default: '24 AWG',
      bind: {
        A: 'area'
      }
    }
  ],

  extraOutputs: [
    {
      title: tx("Total Resistance"),
      formula: '((p * L) / (A/10**6))*2',
      unit: 'Ω'
    },
    {
      title: tx("Total Power Dissipated"),
      formula: 'I**2 * (((p * L) / (A/10**6))*2)',
      unit: 'W'
    }
  ],
  variables: [
    {
      name: 'L',
      title: tx("Length"),
      unit: 'meter',
      default: 1
    },
    {
      name: 'A',
      title: tx("Wire Area"),
      unit: 'mm2',
      default: 1
    },

    {
      name: 'I',
      title: tx("Current"),
      unit: 'A',
      default: 1
    },
    {
      name: 'p',
      title: tx("Resistivity"),
      unit: 'Ω/m3',
      default: 1,
      defaultPrefix: 'n'
    },
    {
      name: 'x',
      title: tx("Voltage Drop"),
      unit: 'V'
    }
  ]
};

export default voltageDropInWire;
