import { describe, it, expect } from 'vitest';
import { mapTapToVideoPoint } from './tapFocus';

const box = { width: 300, height: 300 };

describe('mapTapToVideoPoint', () => {
  it('maps the centre tap to the sensor centre', () => {
    const p = mapTapToVideoPoint({ tapX: 150, tapY: 150, box, videoWidth: 1280, videoHeight: 720, cssZoom: 1 });
    expect(p.x).toBeCloseTo(0.5);
    expect(p.y).toBeCloseTo(0.5);
  });

  it('accounts for the horizontal crop of object-fit: cover', () => {
    // 1280x720 into 300x300 -> scale 300/720, drawn width 533.3, 116.7px cut each side
    const p = mapTapToVideoPoint({ tapX: 0, tapY: 150, box, videoWidth: 1280, videoHeight: 720, cssZoom: 1 });
    expect(p.x).toBeCloseTo(116.67 / 533.33, 3);
    expect(p.y).toBeCloseTo(0.5);
  });

  it('accounts for the CSS zoom scaled around the centre', () => {
    // 2x zoom: a tap on the right edge shows what sat at 225px before scaling
    const p = mapTapToVideoPoint({ tapX: 300, tapY: 150, box, videoWidth: 720, videoHeight: 720, cssZoom: 2 });
    expect(p.x).toBeCloseTo(0.75);
    expect(p.y).toBeCloseTo(0.5);
  });

  it('accounts for a vertical crop on a portrait stream', () => {
    const p = mapTapToVideoPoint({ tapX: 150, tapY: 0, box, videoWidth: 720, videoHeight: 1280, cssZoom: 1 });
    expect(p.x).toBeCloseTo(0.5);
    expect(p.y).toBeCloseTo(116.67 / 533.33, 3);
  });

  it('falls back to box-relative coordinates when the stream size is unknown', () => {
    const p = mapTapToVideoPoint({ tapX: 75, tapY: 30, box, videoWidth: 0, videoHeight: 0, cssZoom: 1 });
    expect(p).toEqual({ x: 0.25, y: 0.1 });
  });

  it('clamps the result to 0..1', () => {
    const p = mapTapToVideoPoint({ tapX: -50, tapY: 400, box, videoWidth: 300, videoHeight: 300, cssZoom: 1 });
    expect(p).toEqual({ x: 0, y: 1 });
  });

  it('returns null for an empty box', () => {
    expect(mapTapToVideoPoint({ tapX: 1, tapY: 1, box: { width: 0, height: 0 }, videoWidth: 1, videoHeight: 1, cssZoom: 1 })).toBeNull();
  });
});
