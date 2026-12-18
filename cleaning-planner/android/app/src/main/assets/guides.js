/* How-to guides: an animated illustration plus supplies, steps and a tip for each chore.
   Shapes use classes styled in index.html (.o outline, .w card fill, .s soft fill, .a accent fill,
   .c solid colour, .m muted, .t colour stroke) and keyframes defined there. */
(function () {
  const A = (name, dur, extra = '', delay = 0) => `animation:${name} ${dur}s ease-in-out ${delay}s infinite;${extra}`;
  const L = (name, dur, extra = '', delay = 0) => `animation:${name} ${dur}s linear ${delay}s infinite;${extra}`;
  const FB = 'transform-box:fill-box;transform-origin:center;';
  const at = (x, y, inner, style = '') => `<g transform="translate(${x} ${y})"><g style="${style}">${inner}</g></g>`;
  const floor = '<path class="o" d="M12 152H308"/>';
  const svg = (inner, label) => `<svg viewBox="0 0 320 170" role="img" aria-label="${label}">${inner}</svg>`;
  const range = (n, f) => Array.from({ length: n }, (_, i) => f(i)).join('');
  const blades = (x0, x1, y, h) => { let d = `M${x0} ${y}`; for (let x = x0; x < x1; x += 8) d += ` l4 ${-h} l4 ${h}`; return d; };

  const G = {
    mop: {
      title: 'How to mop a floor',
      svg: svg(`<rect class="s" x="12" y="118" width="296" height="34" rx="4"/>${floor}
        <path class="t" d="M50 136 Q110 120 160 136 T270 136" style="stroke-width:10;opacity:.35;stroke-dasharray:260;--len:260;${A('draw', 3.2)}"/>
        <path class="w" d="M262 104h40l-5 46h-30z"/><path class="o" d="M266 104q16-24 32 0"/><path class="a" d="M265 112h34" style="stroke-width:6"/>
        ${at(150, 0, `<path class="o" d="M0 14V124"/><rect class="a" x="-32" y="122" width="64" height="14" rx="7"/><path class="o" d="M-24 136v8M-12 136v10M0 136v8M12 136v10M24 136v8"/>`, A('gx', 3.2, '--dx:70px'))}
      `, 'A mop moving side to side across the floor, leaving a damp shine'),
      supplies: ['Mop', 'Bucket', 'Warm water', 'Floor cleaner for your floor type'],
      steps: [
        'Sweep or vacuum first, so you aren’t pushing grit around.',
        'Fill the bucket with warm water and a small amount of cleaner. Follow the label: extra soap leaves a sticky film.',
        'Wring the mop until it’s damp, not dripping.',
        'Start in the far corner and work back toward the door in a figure-8, so you never step on the wet floor.',
        'Rinse and wring often. Change the water when it looks cloudy.',
        'Let it air-dry, or go over it with a dry towel.'
      ],
      tip: 'On hardwood or laminate, use a barely damp mop. Standing water can warp it.'
    },
    sweep: {
      title: 'How to sweep',
      svg: svg(`${floor}<path class="w" d="M30 120v32h50z"/><path class="o" d="M30 122l-14-22"/>
        ${range(6, i => `<circle class="m" cx="${170 + i * 18}" cy="${146 - (i % 2) * 4}" r="${2.5 + (i % 3)}" style="${L('pile', 2.6, `--tx:${-118 - i * 18}px;--ty:0px`, i * 0.25)}"/>`)}
        ${at(214, 0, `<path class="o" d="M30 18L-6 126"/><path class="a" d="M-26 126h40l8 22h-56z"/><path class="o" d="M-18 134v12M-8 134v12M2 134v12"/>`, A('gx', 1.3, '--dx:22px'))}
      `, 'A broom sweeping dust toward a dustpan'),
      supplies: ['Broom', 'Dustpan'],
      steps: [
        'Start along the edges and corners, flicking dirt toward the middle of the room.',
        'Use short, controlled strokes, keeping the bristles on the floor so dust doesn’t fly up.',
        'Work everything toward one spot.',
        'Sweep the pile into the dustpan. A few short strokes pick up the last line of dust.'
      ],
      tip: 'Tap the broom on the edge of the trash can to shake out the bristles.'
    },
    vacuum: {
      title: 'How to vacuum',
      svg: svg(`<rect class="s" x="12" y="128" width="296" height="24" rx="4"/>${floor}
        <path class="t" d="M30 140H290" style="stroke-width:12;opacity:.3;stroke-dasharray:260;--len:260;${A('draw', 3)}"/>
        ${at(160, 0, `<path class="o" d="M0 20V82"/><path class="o" d="M-12 20h24"/><rect class="a" x="-18" y="78" width="36" height="54" rx="12"/><rect class="w" x="-32" y="128" width="64" height="14" rx="7"/><circle class="w" cx="-24" cy="146" r="5"/><circle class="w" cx="24" cy="146" r="5"/>`, A('gx', 3, '--dx:80px'))}
      `, 'An upright vacuum moving back and forth in rows'),
      supplies: ['Vacuum', 'Crevice tool', 'Dusting brush'],
      steps: [
        'Pick up small items, cords and socks first.',
        'Empty the bin, or change the bag if it’s more than half full. Suction drops when it’s full.',
        'Do the edges and corners with the crevice tool.',
        'Vacuum in slow, overlapping rows. Pull back slowly: that’s when most dirt is lifted.',
        'Go over busy areas twice, from different directions.'
      ],
      tip: 'Set the height for the floor: lower for hard floors and short carpet, higher for plush rugs.'
    },
    dust: {
      title: 'How to dust',
      svg: svg(`<rect class="w" x="30" y="108" width="260" height="10" rx="3"/><path class="o" d="M60 118v14M260 118v14"/>
        <rect class="a" x="48" y="66" width="28" height="42" rx="10"/><path class="o" d="M56 66v-8h12v8"/>
        <rect class="w" x="222" y="72" width="12" height="36" rx="2"/><rect class="w" x="236" y="78" width="12" height="30" rx="2"/><rect class="a" x="250" y="70" width="12" height="38" rx="2"/>
        ${range(5, i => `<circle class="m" cx="${100 + i * 24}" cy="104" r="2.5" style="${A('vanish', 2.4, '', i * 0.2)}"/>`)}
        ${at(150, 96, `<path class="a" d="M-24 0q12-12 24-4q12 8 24-4v12q-12 10-24 2q-12-8-24 2z"/>`, A('gx', 2.4, '--dx:46px'))}
      `, 'A cloth wiping dust off a shelf'),
      supplies: ['Microfiber cloth', 'Extendable duster for high spots'],
      steps: [
        'Work from top to bottom: ceiling fans and high shelves first, then furniture, so dust falls onto places you haven’t done yet.',
        'Lift items, wipe underneath, then put them back.',
        'Wipe in one direction and fold the cloth to a clean side as it gets dusty.',
        'Don’t forget lamps, frames, baseboards and electronics (dry cloth only on screens).',
        'Vacuum the floor afterwards to catch anything that fell.'
      ],
      tip: 'A slightly damp microfiber cloth traps dust instead of spreading it into the air.'
    },
    mirror: {
      title: 'How to clean mirrors',
      svg: svg(`<ellipse class="w" cx="130" cy="84" rx="62" ry="74"/><path class="o" d="M96 46l-18 26M108 44l-26 40" style="opacity:.25"/>
        ${[[110, 68], [152, 96], [126, 124], [148, 56]].map(([x, y], i) => `<circle class="m" cx="${x}" cy="${y}" r="7" style="opacity:.5;${A('vanish', 3, '', i * 0.5)}"/>`).join('')}
        ${at(130, 84, `<rect class="a" x="-15" y="-11" width="30" height="22" rx="6"/>`, A('zwipe', 3, '', 0).replace('infinite', 'infinite alternate'))}
        <rect class="a" x="240" y="92" width="36" height="56" rx="9"/><rect class="w" x="246" y="72" width="24" height="20" rx="4"/><rect class="w" x="230" y="75" width="16" height="7" rx="2"/>
        ${range(3, i => `<circle class="c" cx="${218 - i * 8}" cy="${78 + (i - 1) * 6}" r="4" style="opacity:.5;${FB}${A('puff', 1.5, '', i * 0.15)}"/>`)}
      `, 'A cloth wiping a mirror in a Z pattern from top to bottom'),
      supplies: ['Glass cleaner', 'Two microfiber cloths', 'Rubbing alcohol for stubborn spots'],
      steps: [
        'Dust the mirror first with a dry cloth.',
        'Spray the cleaner onto the cloth, not the mirror. Drips can seep behind the edges and spoil the silver backing.',
        'Wipe in a Z pattern from top to bottom.',
        'Buff with the second, dry cloth to remove streaks.',
        'For toothpaste or hairspray spots, dab with a little rubbing alcohol first.'
      ],
      tip: 'Avoid cleaning glass in direct sunlight. It dries too fast and streaks.'
    },
    dishes: {
      title: 'How to wash dishes',
      svg: svg(`<path class="o" d="M16 100H304"/><rect class="s" x="40" y="100" width="240" height="50" rx="10"/><path class="o" d="M196 100V62q0-14 14-14h18v10"/>
        <circle class="w" cx="130" cy="94" r="42"/><circle class="o" cx="130" cy="94" r="27"/>
        ${at(130, 94, `<rect class="a" x="16" y="-30" width="26" height="16" rx="4"/>`, L('spin', 2.2))}
        ${[[84, 84], [182, 74], [168, 110], [96, 118]].map(([x, y], i) => `<circle class="o" cx="${x}" cy="${y}" r="${4 + i % 3 * 2}" style="${A('rise', 2.4, '', i * 0.5)}"/>`).join('')}
      `, 'A sponge scrubbing a plate in circles with bubbles rising'),
      supplies: ['Dish soap', 'Sponge or brush', 'Drying rack or towel'],
      steps: [
        'Scrape leftover food into the trash.',
        'Fill the sink or a basin with hot, soapy water.',
        'Wash the cleanest things first: glasses, then cutlery, plates, and pots and pans last.',
        'Scrub in small circles, including the backs and rims.',
        'Rinse under clean hot water.',
        'Air-dry on a rack, or towel-dry and put away.'
      ],
      tip: 'Soak stuck-on pans in hot soapy water for 15 minutes while you wash everything else. Keep sharp knives out of the soapy water so no one grabs one by accident.'
    },
    kitchen: {
      title: 'How to clean the kitchen',
      svg: svg(`<rect class="s" x="12" y="110" width="296" height="42" rx="4"/><path class="o" d="M12 110H308M100 110v42M200 110v42"/>
        <rect class="a" x="232" y="76" width="54" height="34" rx="8"/><path class="o" d="M226 84h6M286 84h6M248 76v-6h22v6"/>
        ${[[70, 106], [130, 105], [168, 107]].map(([x, y], i) => `<ellipse class="m" cx="${x}" cy="${y}" rx="10" ry="3" style="opacity:.45;${A('vanish', 2.6, '', i * 0.35)}"/>`).join('')}
        ${at(120, 94, `<rect class="a" x="-26" y="0" width="52" height="14" rx="7"/>`, A('gx', 2.6, '--dx:62px'))}
        ${range(2, i => `<path class="c" d="M${60 + i * 120} 70l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" style="${FB}${A('puff', 2, '', i)}"/>`)}
      `, 'A cloth wiping kitchen counters clean'),
      supplies: ['All-purpose spray', 'Microfiber cloths', 'Dish soap', 'Sponge', 'Trash bags'],
      steps: [
        'Clear the counters and put things away.',
        'Wipe appliance fronts and the inside of the microwave. Heating a bowl of water for 2 to 3 minutes loosens splatters.',
        'Spray and wipe the counters, pushing crumbs toward the sink.',
        'Wipe the stovetop once it’s cool.',
        'Clean the sink and faucet, then sweep and mop the floor.',
        'Take out the trash and recycling.'
      ],
      tip: 'Work top to bottom and toward the sink, so crumbs end up somewhere easy to rinse away.'
    },
    bathroom: {
      title: 'How to clean a bathroom',
      svg: svg(`${floor}<rect class="w" x="124" y="128" width="52" height="24" rx="4"/><path class="w" d="M84 104q66 70 132 0z"/>
        <ellipse class="w" cx="150" cy="100" rx="70" ry="22"/><ellipse class="a" cx="150" cy="102" rx="50" ry="13"/>
        ${at(150, 100, `<path class="o" d="M0 0L26 -74"/><ellipse class="a" cx="0" cy="0" rx="11" ry="7"/>`, L('loop4', 1.8))}
        ${[[120, 96], [176, 92], [150, 90]].map(([x, y], i) => `<circle class="o" cx="${x}" cy="${y}" r="${4 + i}" style="${A('rise', 2.2, '', i * 0.6)}"/>`).join('')}
      `, 'A toilet brush scrubbing around the bowl'),
      supplies: ['Toilet cleaner', 'Toilet brush', 'Bathroom spray', 'Glass cleaner', 'Gloves', 'Cloths'],
      steps: [
        'Squirt toilet cleaner under the rim and let it sit.',
        'Spray the shower, tub and sink and let it soak a few minutes to loosen soap scum.',
        'Clean the mirror, then wipe the sink, faucet and counter.',
        'Scrub the shower and tub, then rinse.',
        'Scrub the toilet bowl and flush. Wipe the outside from the top down: tank, lid, seat, then the base last.',
        'Finish with the floor.'
      ],
      tip: 'Never mix bleach with ammonia or acidic cleaners: the fumes are toxic. Keep a separate cloth just for the toilet.'
    },
    bedroom: {
      title: 'How to tidy a bedroom',
      svg: svg(`${floor}<rect class="w" x="22" y="64" width="18" height="88" rx="4"/><rect class="w" x="22" y="104" width="190" height="30" rx="6"/>
        <rect class="a" x="96" y="96" width="116" height="22" rx="6"/><rect class="w" x="46" y="90" width="46" height="16" rx="8" style="${FB}${A('pulse', 2.4)}"/>
        <path class="o" d="M30 134v18M204 134v18"/>
        <path class="w" d="M236 116h60l-7 36h-46z"/><path class="o" d="M244 128h44M246 140h40" style="opacity:.3"/>
        ${range(2, i => `<rect class="c" x="${252 + i * 16}" y="104" width="14" height="10" rx="3" style="${A('drop', 2.4, '', i * 1.2)}"/>`)}
      `, 'Clothes dropping into a laundry basket next to a made bed'),
      supplies: ['Laundry basket', 'Microfiber cloth', 'Vacuum'],
      steps: [
        'Open a window to air the room out.',
        'Collect clothes into the hamper and put things back where they belong.',
        'Make the bed.',
        'Dust surfaces from top to bottom: shelves, dresser, nightstand and lamps.',
        'Wipe light switches and door handles.',
        'Vacuum, including under the bed.'
      ],
      tip: 'Clear one surface at a time. It’s faster than moving piles around.'
    },
    sheets: {
      title: 'How to change sheets',
      svg: svg(`${floor}<rect class="w" x="30" y="62" width="18" height="90" rx="4"/><rect class="w" x="40" y="104" width="240" height="22" rx="8"/>
        <rect class="s" x="40" y="126" width="240" height="14"/><path class="o" d="M50 140v12M270 140v12"/>
        <path class="a" d="M50 98h220v14q-27 9-55 0t-55 0-55 0-55 0z" style="${A('drop', 3.2)}"/>
        <rect class="w" x="56" y="86" width="50" height="16" rx="8" style="${A('drop', 3.2, '', 0.5)}"/>
      `, 'A fresh sheet floating down onto a mattress'),
      supplies: ['Clean sheet set', 'Pillowcases'],
      steps: [
        'Strip the bed: sheets, pillowcases and mattress protector.',
        'Wash them on the warmest setting the care label allows.',
        'While they wash, vacuum the mattress. Rotate it every few months.',
        'Put the fitted sheet on, starting with two opposite corners.',
        'Lay the flat sheet on top and tuck it in at the foot.',
        'Put on pillowcases, then the blanket and pillows.'
      ],
      tip: 'A second set means you can remake the bed right away instead of waiting for the laundry.'
    },
    curtains: {
      title: 'How to wash curtains',
      svg: svg(`<rect class="w" x="96" y="36" width="128" height="104" rx="4"/><path class="o" d="M160 36V140M96 88H224" style="opacity:.4"/>
        <path class="o" d="M70 30H250"/><circle class="w" cx="66" cy="30" r="5"/><circle class="w" cx="254" cy="30" r="5"/>
        <g style="${A('lift', 4)}"><path class="a" d="M74 32h46v112q-11 6-23 0t-23 0z"/><path class="a" d="M200 32h46v112q-11 6-23 0t-23 0z"/>
        ${range(4, i => `<circle class="w" cx="${82 + i * 10}" cy="32" r="3"/><circle class="w" cx="${208 + i * 10}" cy="32" r="3"/>`)}</g>
      `, 'Curtains lifting off the rod and being rehung'),
      supplies: ['Step stool', 'Vacuum with brush attachment'],
      steps: [
        'Check the care label: machine wash, hand wash or dry clean.',
        'Vacuum them on the rod with the brush tool to lift loose dust.',
        'Take them down and remove any hooks or rings.',
        'Wash on a gentle cycle in cool water, then hang to dry or tumble on low.',
        'Wipe the rod and window frame while the curtains are down.',
        'Rehang them while slightly damp so the wrinkles fall out.'
      ],
      tip: 'Lined or blackout curtains often need dry cleaning. Check before washing.'
    },
    filter: {
      title: 'How to change an air filter',
      svg: svg(`${floor}<rect class="w" x="40" y="18" width="124" height="134" rx="6"/><path class="o" d="M58 34h88M58 44h88M58 54h88" style="opacity:.35"/>
        <rect class="s" x="40" y="92" width="124" height="18"/>
        <g style="${A('out', 4.4)}"><rect class="m" x="40" y="93" width="124" height="16" rx="2" style="opacity:.75"/></g>
        <g style="${A('in', 4.4)}"><rect class="w" x="40" y="93" width="124" height="16" rx="2"/><path class="o" d="M46 101l6-6 6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-12 6 12 6-6" style="opacity:.3"/>
        <path class="t" d="M84 101h34m-8-6 8 6-8 6" style="stroke-width:3"/></g>
        ${range(3, i => `<path class="t" d="M${200 + i * 30} 140V40" style="stroke-dasharray:6 10;opacity:.5;${L('dash', 1.2)}"/>`)}
      `, 'An old dirty filter sliding out and a clean one sliding in'),
      supplies: ['New filter, same size as the old one'],
      steps: [
        'Note the size printed on the edge of the old filter (for example 16x25x1) and buy a matching one.',
        'Turn the system off at the thermostat.',
        'Slide out the old filter, at the furnace or behind the return-air grille.',
        'Insert the new one with its airflow arrow pointing toward the furnace (away from the return grille).',
        'Close the cover and turn the system back on.',
        'Write today’s date on the filter’s edge.'
      ],
      tip: 'Every 1 to 3 months is typical. Pets, allergies or a dusty home mean closer to monthly; thick 4-inch filters last longer.'
    },
    dryer: {
      title: 'How to clean a dryer vent',
      svg: svg(`${floor}<rect class="w" x="26" y="40" width="104" height="112" rx="8"/><path class="o" d="M26 60h104"/><circle class="w" cx="78" cy="104" r="30"/><circle class="s" cx="78" cy="104" r="19"/>
        <path d="M130 74h40q20 0 20 20v10q0 18 20 18h40" style="fill:none;stroke:var(--ink);stroke-width:20;stroke-linecap:round"/>
        <path d="M130 74h40q20 0 20 20v10q0 18 20 18h40" style="fill:none;stroke:var(--soft);stroke-width:15;stroke-linecap:round"/>
        ${at(250, 122, `<path class="o" d="M8 0h56"/><rect class="a" x="-12" y="-9" width="22" height="18" rx="4"/>`, A('gx', 1.6, '--dx:20px'))}
        ${range(4, i => `<circle class="m" cx="${262 + i * 8}" cy="${136 + (i % 2) * 6}" r="${3 + i % 2}" style="${A('drop', 1.8, '', i * 0.4).replace('drop', 'fall')}"/>`)}
      `, 'A long brush scrubbing lint out of a dryer duct'),
      supplies: ['Dryer vent brush kit', 'Vacuum', 'Screwdriver or nut driver', 'Foil tape'],
      steps: [
        'Clean the lint screen after every load. This guide is the deeper yearly clean.',
        'Unplug the dryer. For a gas dryer, also turn off the gas valve.',
        'Pull it out and disconnect the duct from the back.',
        'Run the vent brush through the duct and the wall opening, then vacuum up the lint.',
        'Clean the outside vent flap so it opens freely.',
        'Reconnect with clamps or foil tape (not cloth duct tape), push the dryer back without crushing the duct, and run it to check air blows outside.'
      ],
      tip: 'Lint buildup is a leading cause of dryer fires. Loads taking longer to dry is a sign the vent is clogged.'
    },
    hvac: {
      title: 'HVAC maintenance',
      svg: svg(`${floor}<rect class="w" x="56" y="58" width="150" height="94" rx="8"/><path class="o" d="M66 70v72M74 70v72M188 70v72M196 70v72" style="opacity:.35"/>
        <circle class="w" cx="131" cy="104" r="36"/>
        <g transform="translate(131 104)"><g style="${L('spin', 1.4)}"><ellipse class="a" cx="0" cy="-16" rx="8" ry="16"/><ellipse class="a" cx="0" cy="-16" rx="8" ry="16" transform="rotate(120)"/><ellipse class="a" cx="0" cy="-16" rx="8" ry="16" transform="rotate(240)"/><circle class="w" r="6"/></g></g>
        <path class="o" d="M288 30l-26 14"/><rect class="a" x="248" y="38" width="20" height="12" rx="3" transform="rotate(-28 258 44)"/>
        <path class="t" d="M248 52q-30 0-46 40" style="stroke-width:4;stroke-dasharray:4 8;${L('dash', 0.8)}"/>
        <path class="t" d="M248 50q-36-6-58 30" style="stroke-width:4;stroke-dasharray:4 8;${L('dash', 0.8)}"/>
      `, 'An outdoor AC unit with its fan spinning while a hose rinses the fins'),
      supplies: ['Garden hose', 'Soft brush', 'Fin comb (optional)', 'New indoor filter'],
      steps: [
        'Turn off the power at the outdoor disconnect box and at the breaker.',
        'Clear leaves, grass and debris around the outdoor unit. Keep about 2 feet of space around it.',
        'Brush off the fins gently. Straighten bent fins with a fin comb.',
        'Rinse the fins with a garden hose at gentle pressure. Never use a pressure washer.',
        'Change the indoor filter and check the condensate drain line isn’t clogged.',
        'Book a professional tune-up once a year: spring for cooling, fall for heating.'
      ],
      tip: 'Keep shrubs and clutter away from the outdoor unit so it can breathe.'
    },
    mow: {
      title: 'How to mow the lawn',
      svg: svg(`<rect class="c" x="12" y="110" width="296" height="42" style="opacity:.35"/>
        <path class="t" d="${blades(12, 308, 110, 14)}" style="stroke-width:2.5"/>
        <g style="${FB}transform-origin:left;${L('reveal', 5)}"><rect class="s" x="12" y="92" width="270" height="18"/><rect class="c" x="12" y="110" width="270" height="42" style="opacity:.35"/>
          ${range(5, i => `<rect class="c" x="${12 + i * 54}" y="110" width="27" height="42" style="opacity:.2"/>`)}</g>
        ${at(4, 0, `<path class="o" d="M6 92L-14 52"/><path class="o" d="M-22 52h16"/><rect class="a" x="0" y="90" width="50" height="18" rx="6"/><circle class="w" cx="9" cy="112" r="7"/><circle class="w" cx="42" cy="112" r="7"/>`, L('travel', 5, '--dx:270px'))}
        ${floor}
      `, 'A lawn mower moving across tall grass, leaving neat stripes behind'),
      supplies: ['Mower', 'Fuel or charged battery', 'Closed-toe shoes', 'Eye and ear protection'],
      steps: [
        'Walk the lawn and pick up sticks, stones and toys.',
        'Set the blade high. Never cut more than a third of the grass height at once.',
        'Mow in straight rows that overlap slightly.',
        'Change direction each time you mow to keep the grass upright and avoid ruts.',
        'Leave the clippings on the lawn as natural fertilizer, unless they clump.',
        'Clean under the deck only with the blade stopped and the spark plug or battery removed.'
      ],
      tip: 'Mow when the grass is dry. A sharp blade cuts cleanly instead of tearing the grass.'
    },
    rake: {
      title: 'How to rake leaves',
      svg: svg(`<rect class="c" x="12" y="128" width="296" height="24" style="opacity:.3"/>${floor}
        <path d="M228 152q32-40 66 0z" style="fill:var(--c-systems);opacity:.85;stroke:var(--ink);stroke-width:2.5"/>
        ${range(7, i => { const x = 34 + i * 26, y = 140 - (i % 3) * 4; return `<ellipse cx="${x}" cy="${y}" rx="7" ry="4" transform="rotate(${i * 40} ${x} ${y})" style="fill:var(--c-${i % 2 ? 'systems' : 'yard'});stroke:var(--ink);stroke-width:1.5;${L('pile', 3, `--tx:${250 - x}px;--ty:${136 - y}px`, i * 0.2)}"/>`; })}
        ${at(150, 0, `<path class="o" d="M-30 16L18 128"/><path class="o" d="M-2 132h44M2 132v10M12 132v10M22 132v10M32 132v10M42 132v10"/>`, A('gx', 1.5, '--dx:40px'))}
      `, 'A rake pulling leaves into a pile'),
      supplies: ['Leaf rake', 'Tarp or yard bags', 'Gloves'],
      steps: [
        'Rake on a dry, calm day, and work with the wind rather than against it.',
        'Lay a tarp nearby and rake leaves onto it with short, pulling strokes.',
        'Make several small piles instead of one big one.',
        'Drag the tarp to the bin, or bag the leaves.'
      ],
      tip: 'Switch hands now and then to spread the strain. A wide, flexible rake is best on grass.'
    },
    edge: {
      title: 'How to edge with a trimmer',
      svg: svg(`<rect class="c" x="12" y="96" width="296" height="24" style="opacity:.35"/><rect class="w" x="12" y="120" width="296" height="32"/><path class="o" d="M60 120v32M120 120v32M180 120v32M240 120v32" style="opacity:.3"/>
        <path class="t" d="${blades(12, 308, 128, 9).replace(/l4 -9 l4 9/g, 'l4 -9 l4 9')}" style="stroke-width:2.5"/>
        <g style="${FB}transform-origin:left;${L('reveal', 4.5)}"><rect class="w" x="12" y="120" width="276" height="16" style="stroke:none"/></g>
        ${at(20, 0, `<path class="o" d="M0 116L-50 30"/><path class="o" d="M-40 46l-10 4"/><g transform="translate(0 120)"><g style="${L('spin', 0.3)}"><path class="o" d="M-16 0H16"/></g></g><circle class="a" cx="0" cy="118" r="7"/>
          ${range(3, i => `<circle class="c" cx="${-8 + i * 8}" cy="${108 - i * 6}" r="2.5" style="${FB}${A('puff', 0.8, '', i * 0.2)}"/>`)}`, L('travel', 4.5, '--dx:262px'))}
      `, 'A string trimmer moving along the edge of a sidewalk'),
      supplies: ['String trimmer', 'Eye protection', 'Long pants and closed shoes'],
      steps: [
        'Check the line length and the fuel or battery.',
        'Clear stones and debris off the edge first.',
        'For a crisp edge along a sidewalk or driveway, turn the trimmer so the string spins vertically.',
        'Walk slowly along the edge with the head just above the pavement.',
        'Around posts and fences, hold the head level and tip it slightly.',
        'Sweep or blow the clippings off the pavement.'
      ],
      tip: 'Keep people and pets well back. The string can throw stones hard enough to hurt.'
    },
    bushes: {
      title: 'How to trim bushes',
      svg: svg(`${floor}<path class="a" d="M70 152q-30-6-16-40q-4-40 38-42q22-26 64-8q40-18 62 12q36 4 34 42q16 30-14 36z"/>
        ${range(7, i => `<path class="t" d="M${86 + i * 24} ${74 - (i % 2) * 6}l${i % 2 ? 4 : -4} -14" style="stroke-width:3;${A('vanish', 3, '', i * 0.25)}"/>`)}
        ${at(160, 44, `<path class="o" d="M0 0l-30-28M0 0l-34-20"/><g style="${A('snip', 0.6, '--r:-16deg')}"><path class="w" d="M0 0l40 6-40 4z"/></g><g style="${A('snip', 0.6, '--r:16deg')}"><path class="w" d="M0 0l40-6-40-4z"/></g>`, A('gx', 3, '--dx:70px'))}
        ${range(3, i => `<path class="t" d="M${120 + i * 40} 60l4-8" style="stroke-width:3;${A('drop', 2, '', i * 0.6).replace('drop', 'fall')}"/>`)}
      `, 'Hedge shears trimming the top of a bush'),
      supplies: ['Hedge shears or trimmer', 'Gloves', 'Eye protection', 'Tarp for clippings'],
      steps: [
        'In spring and summer, check for bird nests before you start.',
        'Lay a tarp underneath to catch the clippings.',
        'Cut out dead or broken branches first.',
        'Trim the sides so the bush is a little wider at the bottom than the top. That lets light reach the lower leaves.',
        'Shape the top last, stepping back often to check it’s even.',
        'Don’t remove more than about a third of the growth at once.'
      ],
      tip: 'Trim flowering shrubs right after they bloom, so you don’t cut off next year’s flowers.'
    }
  };

  /* Pick a guide for a chore: its saved guide key, or a match on its name. */
  const MATCH = [['mop', 'mop'], ['sweep', 'sweep'], ['vacuum', 'vacuum'], ['mirror', 'mirror'], ['window', 'mirror'], ['glass', 'mirror'],
    ['dish', 'dishes'], ['kitchen', 'kitchen'], ['bath', 'bathroom'], ['toilet', 'bathroom'], ['shower', 'bathroom'], ['sheet', 'sheets'],
    ['bed', 'bedroom'], ['curtain', 'curtains'], ['filter', 'filter'], ['dryer', 'dryer'], ['hvac', 'hvac'], ['furnace', 'hvac'], ['a/c', 'hvac'],
    ['mow', 'mow'], ['lawn', 'mow'], ['rak', 'rake'], ['leaves', 'rake'], ['edg', 'edge'], ['bush', 'bushes'], ['hedge', 'bushes'], ['shrub', 'bushes'], ['dust', 'dust']];
  /* Special tools that get a shop link: supply name -> search words. */
  window.SHOP = {
    'Microfiber cloth': 'microfiber cleaning cloths',
    'Two microfiber cloths': 'microfiber glass cleaning cloths',
    'Microfiber cloths': 'microfiber cleaning cloths',
    'Extendable duster for high spots': 'extendable microfiber duster',
    'Mop': 'spin mop and bucket',
    'Crevice tool': 'vacuum crevice tool attachment',
    'Toilet brush': 'toilet brush with holder',
    'Dryer vent brush kit': 'dryer vent cleaning brush kit',
    'Fin comb (optional)': 'ac condenser fin comb',
    'New filter, same size as the old one': 'hvac furnace air filter',
    'Hedge shears or trimmer': 'hedge shears',
    'String trimmer': 'string trimmer',
    'Leaf rake': 'leaf rake',
    'Vacuum with brush attachment': 'vacuum dusting brush attachment'
  };
  window.GUIDES = G;
  window.guideFor = t => {
    if (t && t.guide && G[t.guide]) return t.guide;
    const n = String((t && t.name) || '').toLowerCase();
    for (const [k, g] of MATCH) if (n.includes(k)) return g;
    return '';
  };
})();
