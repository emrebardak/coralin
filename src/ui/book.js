// The fish book: look at an animal for a moment and its page fills in. Nothing is lost when the page closes.
import { t } from './lang.js';
const $ = id => document.getElementById(id), KEY = 'lagoon-book', clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
// animal, name, one line about it, where to look for it
export const PAGES = [
  ['clown', 'Common clownfish', 'Lives safely among the stinging arms of an anemone.', 'In an anemone'],
  ['percula', 'Orange clownfish', 'Almost the twin of the common clownfish, with thicker black edges.', 'In an anemone'],
  ['clarkii', 'Clark’s anemonefish', 'The biggest one is the mother, and she leads the group.', 'In an anemone'],
  ['mccullochi', 'McCulloch’s anemonefish', 'Lives only in bubble-tip anemones. An endangered fish.', 'In an anemone'],
  ['anemone', 'Bubble-tip anemone', 'Home to 14 kinds of clownfish. Its tips can swell like bubbles.', 'Coral garden'],
  ['bluetang', 'Blue tang', 'Hides a sharp blade beside its tail.', 'Coral garden'],
  ['yellowtang', 'Yellow tang', 'Grazes on algae and keeps the coral clean.', 'Coral garden'],
  ['powderblue', 'Powder blue tang', 'Eats algae and swims in loose, friendly groups.', 'Coral garden'],
  ['lineatus', 'Lined surgeonfish', 'A striped member of the surgeonfish family that grazes on algae.', 'Coral garden'],
  ['parrot', 'Parrotfish', 'Scrapes algae off the reef with its beak and keeps it in balance.', 'Coral garden'],
  ['butterfly', 'Raccoon butterflyfish', 'Its dark mask hides its real eyes.', 'Coral garden'],
  ['klein', 'Yellowspot butterflyfish', 'A golden butterflyfish of the coral garden.', 'Coral garden'],
  ['idol', 'Moorish idol', 'Often stays with one partner for a long time.', 'Coral garden'],
  ['sergeant', 'Sergeant major', 'The father guards the eggs.', 'Shallow water'],
  ['chromis', 'Green chromis', 'A whole cloud drops into the coral when scared.', 'Coral garden'],
  ['anthias', 'Orange anthias', 'Every one starts life as a female.', 'Coral garden'],
  ['cardinal', 'Cardinalfish', 'In a big shoal every fish keeps watch, so danger is seen sooner.', 'On a coral head'],
  ['snapper', 'Bluestripe snapper', 'The whole school swims the same way at the same time.', 'Coral garden'],
  ['fusilier', 'Yellowtail fusilier', 'Travels the reef edge in fast streams.', 'Open water'],
  ['cleaner', 'Bluestreak cleaner wrasse', 'The doctor of the reef. Its dance calls big fish in to be cleaned.', 'On a coral head'],
  ['moonwrasse', 'Moon wrasse', 'Its yellow tail is shaped like a crescent moon.', 'Coral garden'],
  ['bluehead', 'Bluehead wrasse', 'A yellow one can turn into a blue-headed leader in about eight days.', 'Coral garden'],
  ['emperor', 'Emperor angelfish', 'Easily takes charge when other angelfish are around.', 'Coral garden'],
  ['annularis', 'Blue-ringed angelfish', 'Grows to 30 cm, with a blue ring behind its head.', 'Coral garden'],
  ['asfur', 'Arabian angelfish', 'Dark blue with a yellow half-moon. Up to 40 cm.', 'Coral garden'],
  ['bellus', 'Bellus angelfish', 'She wears wide black bands, he wears orange ones.', 'Reef wall'],
  ['bermudensis', 'Blue angelfish', 'Young ones are dark with bright blue lines. Adults turn yellowish.', 'Coral garden'],
  ['caeruleo', 'Bluespotted angelfish', 'A small angelfish, 21 cm at most, covered in blue dots.', 'Coral garden'],
  ['blueface', 'Blueface angelfish', 'A blue face with a yellow mask. Up to 40 cm.', 'Coral garden'],
  ['cortez', 'Cortez angelfish', 'Dark with yellow bands, and up to 46 cm long.', 'Coral garden'],
  ['grouper', 'Coral hind', 'Waits in the shade of rocks and wrecks.', 'Deep sand and wreck'],
  ['africanhind', 'African hind', 'Reaches 69 cm. Look for it near the wreck.', 'Deep sand and wreck'],
  ['blacktip', 'Blacktip grouper', 'The spines on its back have black tips.', 'Coral garden'],
  ['blueyellow', 'Blue-and-yellow grouper', 'A big one: up to 90 cm, with yellow fins.', 'Deep sand and wreck'],
  ['peacock', 'Peacock grouper', 'Blue spots all over a dark body.', 'Coral garden'],
  ['blueline', 'Blueline grouper', 'Dark bronze with blue lines from head to tail.', 'Coral garden'],
  ['coney', 'Coney', 'Grows to 41 cm. This one is in its golden colours.', 'Coral garden'],
  ['goldengrouper', 'Golden grouper', 'Up to 86 cm of pure gold.', 'Coral garden'],
  ['graysby', 'Pacific graysby', 'A small grouper, 30 cm at most.', 'Coral garden'],
  ['panther', 'Panther grouper', 'White with black spots, and a hump behind its small head.', 'Coral garden'],
  ['flagtail', 'Flagtail grouper', 'Its body gets darker towards a very dark tail.', 'Coral garden'],
  ['harlequinhind', 'Harlequin hind', 'Purple lines on orange. Up to 43 cm.', 'Deep sand and wreck'],
  ['lyretail', 'Lyretail grouper', 'A tail like a lyre, with a glowing yellow-green edge.', 'Coral garden'],
  ['saddle', 'Saddle grouper', 'The giant of its family: up to 125 cm.', 'Reef wall'],
  ['leaflip', 'Leaflip grouper', 'Has a big mouth that opens like a hinge.', 'Coral garden'],
  ['soapfish', 'Golden-striped soapfish', 'Dark brown with pale yellow stripes.', 'Coral garden'],
  ['harlequinbass', 'Harlequin bass', 'A long nose and a black and white chequered coat.', 'Coral garden'],
  ['chalkbass', 'Chalk bass', 'Tiny: only 8 cm when fully grown.', 'On a coral head'],
  ['comber', 'Painted comber', 'Its face looks scribbled on with a pen.', 'Coral garden'],
  ['marinebetta', 'Marine betta', 'Dark with white dots, and a false eye near its tail.', 'On a coral head'],
  ['trigger', 'Clown triggerfish', 'Wedges itself into cracks with a strong spine.', 'Coral garden'],
  ['titan', 'Titan triggerfish', 'Blows water into the sand to find food. Small fish follow for scraps.', 'Sandy paths'],
  ['puffer', 'Pufferfish', 'Swallows water and becomes a ball.', 'Coral garden'],
  ['porcupine', 'Porcupinefish', 'Swallows water, swells up and becomes a ball of spines.', 'Coral garden'],
  ['boxfish', 'Yellow boxfish', 'A yellow cube with black dots that lives on coral reefs.', 'Coral garden'],
  ['lion', 'Lionfish', 'Beautiful, but the spines are venomous. Look, do not touch.', 'Cave and wreck'],
  ['lizardfish', 'Reef lizardfish', 'Wears a coat of slime and visits the cleaner wrasse.', 'On a coral head'],
  ['octopus', 'Reef octopus', 'Has three hearts and wears the colours of the rock.', 'On a coral head'],
  ['jack', 'Bigeye trevally', 'Hunts in packs: they circle small fish and press them to the reef.', 'Open water'],
  ['barracuda', 'Barracuda', 'Patrols the outer reef in big schools, fast as a torpedo.', 'Open water'],
  ['shark', 'Blacktip reef shark', 'Shy and harmless to calm divers.', 'Deep sand and wreck'],
  ['turtle', 'Sea turtle', 'Can hold its breath for hours while resting.', 'Coral garden'],
  ['manta', 'Manta ray', 'Flies through the water and eats only tiny plankton.', 'Open water'],
  ['dolphin', 'Bottlenose dolphin', 'Sleeps with one half of its brain at a time.', 'Open water'],
  ['jelly', 'Moon jellyfish', 'Has no brain, no heart and no bones.', 'Cave and wreck'],
  ['cervicornis', 'Staghorn coral', 'Young fish hide in its branches. Critically endangered.', 'Coral garden'],
  ['prolifera', 'Fused staghorn coral', 'A natural mix of two other corals.', 'Coral garden'],
  ['aspera', 'Aspera staghorn coral', 'Lives no deeper than 5 metres and turns pale in warm water.', 'Shallow water'],
  ['pulchra', 'Pulchra staghorn coral', 'Times its breeding by the moon. Broken pieces grow again.', 'Coral garden'],
  ['sponge', 'Sea sponge', 'Filters the water and turns it into food for the corals.', 'All over the reef'],
  ['diadema', 'Long-spined sea urchin', 'Eats algae and keeps the reef in balance.', 'Coral garden'],
  ['clam', 'Giant clam', 'Shuts when you come close. Wait, and it opens again.', 'Sandy paths'],
  ['thorns', 'Crown-of-thorns starfish', 'Venomous, up to a metre wide, and hungry for coral at night.', 'A coral head at night'],
  ['triton', 'Giant triton snail', 'The natural hunter of the crown-of-thorns starfish.', 'On a coral head']
];
export const GROUPS = { clown: 'Among the anemones', bluetang: 'Grazers and small fish', emperor: 'Angelfish', grouper: 'Groupers and sea basses', trigger: 'Odd ones', jack: 'Hunters and travellers', cervicornis: 'Corals and reef builders' }; // each heading stands before this animal
// ready pictures (made by tools/portraits.js): drawing them during play stopped the game for up to half a second
export const portrait = k => `./assets/fish/${k}.png`;
export function createBook() {
  const ready = PAGES.map(([k]) => Object.assign(new Image(), { src: portrait(k) })); // loaded before they are needed
  let found; try { found = new Set(JSON.parse(localStorage.getItem(KEY) || '[]')); } catch { found = new Set(); } const mine = new Map(); let look = 0, on = null; const save = () => { try { localStorage.setItem(KEY, JSON.stringify([...found])); } catch {} };
  function draw() { $('bCount').textContent = `${found.size} / ${PAGES.length}`; $('bGrid').replaceChildren(...PAGES.flatMap(([k, name, note, place]) => { const li = document.createElement('li'), im = document.createElement('img'), h = document.createElement('h3'), p = document.createElement('p'), has = found.has(k); im.src = has && mine.get(k) || portrait(k); im.alt = ''; if (has && mine.has(k)) im.className = 'mine'; /* your own photo, when you have taken one */ h.textContent = has ? t(name) : '?'; p.textContent = has ? t(note) : `${t('Look here')}: ${t(place)}`; if (!has) li.className = 'no'; li.append(im, h, p); if (!GROUPS[k]) return li; const top = document.createElement('li'); top.className = 'head'; top.textContent = t(GROUPS[k]); return [top, li]; })); }
  const badge = () => { $('bookN').textContent = `${found.size}/${PAGES.length}`; };
  badge(); return { found, mine, draw, ready, count: PAGES.length, clear() { found.clear(); save(); badge(); },
    add(k) { if (found.has(k)) return null; found.add(k); save(); badge(); return PAGES.find(p => p[0] === k); },
    watch(seen, dt) { // returns the page when a new animal has just been recorded
      const k = seen.k; if (!k || found.has(k)) { look = Math.max(0, look - dt * 2); on = look ? on : null; } else if (k === on) look += dt; else { on = k; look = 0; } const f = clamp(look / 1.1); $('eye').style.setProperty('--f', f); $('eye').classList.toggle('on', f > 0); if (f < 1 || !on) return null; const page = PAGES.find(p => p[0] === on); found.add(on); look = 0; on = null; save(); badge(); return page; } };
}
