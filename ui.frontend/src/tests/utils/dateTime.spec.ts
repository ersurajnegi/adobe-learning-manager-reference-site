jest.mock('@almLib/utils/translationService', () => ({
  GetTranslation: jest.fn(k => k),
  GetTranslationReplaced: jest.fn((k, v) => `${v} ${k}`),
}));

import {
  convertSecondsToHourAndMinsText,
  modifyTime,
  GetFormattedDate,
  calculateSecondsToTime,
} from '@almLib/utils/dateTime';

describe('dateTime', () => {
  it('convertSecondsToHourAndMinsText', () => {
    convertSecondsToHourAndMinsText(0);
    convertSecondsToHourAndMinsText(60);
    convertSecondsToHourAndMinsText(3600);
    convertSecondsToHourAndMinsText(3661);
  });

  it('modifyTime', () => {
    modifyTime('2024-01-15T10:30:00', 'en-US');
    modifyTime('invalid', 'en-US');
  });

  it('GetFormattedDate', () => {
    GetFormattedDate('2024-01-15', 'en-US');
    GetFormattedDate('invalid', 'en-US');
  });

  it('calculateSecondsToTime', () => {
    calculateSecondsToTime(0);
    calculateSecondsToTime(3661);
  });
});
