import { dureeLisible } from './duree';

describe('dureeLisible', () => {
  it('écrit une durée en heures et minutes', () => {
    expect(dureeLisible(45)).toBe('45 min');
    expect(dureeLisible(120)).toBe('2 h');
    expect(dureeLisible(90)).toBe('1 h 30');
    expect(dureeLisible(65)).toBe('1 h 05');
  });
});
