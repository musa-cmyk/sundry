import 'i18next';

import translation from '../locales/en/translation.json';
import string from '../locales/en/string.json';
import number from '../locales/en/number.json';
import video from '../locales/en/video.json';
import list from '../locales/en/list.json';
import json from '../locales/en/json.json';
import time from '../locales/en/time.json';
import csv from '../locales/en/csv.json';
import pdf from '../locales/en/pdf.json';
import audio from '../locales/en/audio.json';
import xml from '../locales/en/xml.json';
import image from '../locales/en/image.json';
import converters from '../locales/en/converters.json';

declare module 'i18next' {
  interface CustomTypeOptions {
    resources: {
      translation: typeof translation;
      string: typeof string;
      number: typeof number;
      video: typeof video;
      list: typeof list;
      json: typeof json;
      time: typeof time;
      csv: typeof csv;
      pdf: typeof pdf;
      audio: typeof audio;
      xml: typeof xml;
      image: typeof image;
      converters: typeof converters;
    };
  }
}
