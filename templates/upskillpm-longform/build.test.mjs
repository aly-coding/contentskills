// node --test templates/upskillpm-longform/build.test.mjs
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {keepFromWords, subtract, mapper, srt, stamp} from './build.mjs';

const words = [{text: 'So', start: 1, end: 1.2}, {text: 'today', start: 1.3, end: 1.7}, {text: 'strategy.', start: 4, end: 4.6}];

test('long pauses are taken out, short ones kept, with padding', () => {
  assert.deepEqual(keepFromWords(words, 10, {gap: 0.8, pad: 0.2}), [[0.8, 1.9], [3.8, 4.8]]);
  assert.deepEqual(keepFromWords(words, 10, {gap: 3, pad: 0}), [[1, 4.6]]);
});

test('cut ranges split kept stretches', () => {
  assert.deepEqual(subtract([[0, 10]], [{start: 2, end: 3}, {start: 8, end: 12}]), [[0, 2], [3, 8]]);
});

test('original times map onto the edited timeline, cut times onto the next kept stretch', () => {
  const map = mapper([[1, 2], [4, 6]]);
  assert.equal(map(1.5), 0.5);
  assert.equal(map(3), 1);   // inside the cut: where the next stretch starts
  assert.equal(map(5), 2);
  assert.equal(map(9), 3);   // after the end
});

test('SRT cues break on sentence ends and carry real times', () => {
  const out = srt([{text: 'Hello', start: 0, end: 0.4}, {text: 'there.', start: 0.5, end: 0.9}, {text: 'Next', start: 2, end: 2.3}]);
  assert.match(out, /^1\n00:00:00,000 --> 00:00:00,900\nHello there\.\n\n2\n00:00:02,000 --> 00:00:02,400\nNext\n$/);
  assert.equal(stamp(3725.4), '1:02:05');
  assert.equal(stamp(65), '1:05');
});
