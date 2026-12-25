// Two old melodies the guitar can play by itself. Nobody owns them any more: the tune of Greensleeves is from the 1500s, Pachelbel wrote his canon before 1706. The notes are written out here for this game.
// A tune is a line of note:length, a bar of chords is a line of low notes; both become one list of [beat, note, string, loudness], in order.
const tune = (s, at = 0) => s.trim().split(/\s+/).map(w => { const [n, l] = w.split(':').map(Number), o = [at, n, 5, 0.62]; at += l; return o; }).filter(o => o[1]), sorted = l => l.sort((a, b) => a[0] - b[0]);

const Em = [40, 47, 52], D = [50, 57, 62], B = [47, 54, 59], G = [43, 50, 55], roll = (chords, at) => chords.flatMap((c, bar) => (c.length === 2 ? [[0, c[0][0]], [1, c[0][1]], [3, c[1][0]], [4, c[1][1]]] : [[0, c[0]], [1, c[1]], [3, c[2]], [4, c[1]]]).map(([b, n], k) => [at + bar * 6 + b, n, k % 3, k ? 0.2 : 0.4]));
const verse = '67:2 69:1 71:1.5 72:.5 71:1 69:2 66:1 62:1.5 64:.5 66:1 67:2 64:1 64:1.5 63:.5 64:1 ', high = '74:3 74:1.5 73:.5 71:1 69:2 66:1 62:1.5 64:.5 66:1 ', end = '67:1.5 66:.5 64:1 63:1.5 61:.5 63:1 ';
const greensleeves = sorted([...tune('64:1 ' + verse + '66:2 63:1 59:2 64:1 ' + verse.split(' ').slice(0, 10).join(' ') + ' ' + end + '64:6 ' + high + '67:2 64:1 64:1.5 63:.5 64:1 66:2 63:1 59:3 ' + high + end + '64:6'), ...roll([Em, D, Em, B, Em, D, [Em, B], Em, G, D, Em, B, G, D, [Em, B], Em], 1), [97, 40, 0, 0.4], [97.12, 52, 1, 0.3], [97.24, 59, 2, 0.3], [97.36, 64, 5, 0.4]]);

const ground = [[50, 57, 62, 66], [45, 52, 57, 61], [47, 54, 59, 62], [42, 49, 54, 57], [43, 50, 55, 59], [50, 57, 62, 66], [43, 50, 55, 59], [45, 52, 57, 61]], round = i => ground.flatMap((c, k) => [0, 1, 3, 2].map((s, j) => [i * 16 + k * 2 + j / 2, c[s], s, j ? 0.2 : 0.38])); // the same eight chords, again and again
const parts = ['', '78:2 76:2 74:2 73:2 71:2 69:2 71:2 73:2', '74:2 73:2 71:2 69:2 67:2 66:2 67:2 64:2', '62:1 66:1 69:1 67:1 66:1 62:1 66:1 64:1 62:1 59:1 62:1 69:1 67:1 71:1 69:1 67:1', '66:1 62:1 64:1 73:1 74:1 78:1 81:1 69:1 71:1 67:1 69:1 66:1 62:1 74:1 74:1.5 73:.5', '78:2 76:2 74:2 73:2 71:2 69:2 71:2 73:2'];
const canon = sorted([...parts.flatMap((p, i) => [...(p ? tune(p, i * 16) : []), ...round(i)]), [96, 50, 0, 0.4], [96.15, 57, 1, 0.3], [96.3, 62, 2, 0.3], [96.45, 66, 3, 0.3], [96.6, 74, 5, 0.5]]);

export const SONGS = [{ name: 'Greensleeves', beat: 0.34, notes: greensleeves }, { name: 'Canon in D', beat: 0.66, notes: canon }];
