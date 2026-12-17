import {stage, span} from '../../kit.js';

// A thin bar along the bottom (or top) of the frame that fills with the video, in the theme's accent: the viewer always
// sees how much is left. Put it on one overlay entry from 0 to the end of the video, with "life" (or "length") set to
// that span, so it is full on the last frame. Still on the first frame (no entrance). Props: length (seconds the bar
// takes to fill; defaults to life), y (top of the bar, frame px), height, color (default the accent), track (opacity of
// the unfilled part, 0 hides it), from (0..1 already filled at t 0).
export const meta = {duration: 30, live: true};
export const defaults = {length: null, y: 1906, height: 14, color: null, track: .18, from: 0};

export function mount(el, props = defaults, {look} = {}) {
  const p = {...defaults, ...props}, st = stage(el, look), g = st.root.append('g');
  const color = p.color ?? look.accent;
  g.append('rect').attr('x', 0).attr('y', p.y).attr('width', 1080).attr('height', p.height).attr('fill', look.surface).attr('opacity', p.track);
  const bar = g.append('rect').attr('x', 0).attr('y', p.y).attr('height', p.height).attr('fill', color).attr('width', 0);
  const length = Number(p.length ?? p.life ?? meta.duration);
  return {
    seek(t) {
      const q = p.from + (1 - p.from) * span(t, 0, Math.max(.1, length));
      bar.attr('width', (1080 * q).toFixed(2));
    },
  };
}
