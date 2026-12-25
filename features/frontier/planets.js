export const planetDecks = {
  spindle: [
    {
      title: 'The Counterweight Winch',
      prose: 'Braided carbon cables hum around Spindle as you dock at the swaying upper ring. Winch-boss Taro waves urgently from the gantry: a snapping brake line threatens to drop a loaded cargo barge into the storm-wrapped gas giant below unless a captain steps in.',
      replies: [
        {
          label: 'Fund emergency clamp (25 Cr)',
          needs: { credits: 25 },
          text: 'You wire 25 Credits to the riggers for a magnetic clamp. The barge locks steady and the crew remembers your quick coin.',
          delta: { credits: -25, glory: 2 },
          flag: 'spindle_saved_barge',
          note: 'Paid for an emergency clamp to save a cargo barge at Spindle.',
        },
        {
          label: 'Tow the barge steady',
          needs: { glory: 6 },
          text: 'Your helmsman matches Spindle’s spin and nudges the barge back into its cradle, scraping paint but earning a modest salvage fee.',
          delta: { hull: -8, credits: 35, earned: 35, glory: 2 },
          flag: 'spindle_saved_barge',
          note: 'Towed a slipping cargo barge back to its cradle at Spindle.',
        },
        {
          label: 'Cut the barge loose',
          text: 'You advise Taro to shear the line before it snaps the main tether. The barge plunges into the clouds while the station holds.',
          delta: { glory: 0 },
        },
      ],
    },
    {
      title: 'Spoolhouse Toll',
      prose: 'Dock-clerk Yenna steps onto your airlock ramp with a tension gauge, eyeing your thruster mounts. Spindle’s tether sways in the upper winds, and she asks every visiting hull to contribute either berthage coin or a spare shield-capacitor charge for the ring.',
      replies: [
        {
          label: 'Pay berthage toll (20 Cr)',
          needs: { credits: 20 },
          text: 'Yenna stamps your mooring slate and clears your ship for full ring access.',
          delta: { credits: -20, glory: 1 },
        },
        {
          label: 'Donate shield charge',
          text: 'Your engineer bleeds power into Spindle’s ballast grid. The clerk salutes and logs your generosity with the station guild.',
          delta: { shield: -15, glory: 2 },
          flag: 'spindle_shield_gift',
          note: 'Shared shield power with Spindle’s ballast grid.',
        },
        {
          label: 'Claim charter priority',
          needs: { glory: 8 },
          text: 'Yenna checks your Starfarer standing, nods once, and waives the mooring fee on the spot.',
          delta: { glory: 1 },
        },
      ],
    },
    {
      title: 'Braid-Runner’s Offer',
      prose: 'Inside the vibrating spoolhouse, a veteran cable-rigger spreads coils of tension-grade carbon fiber across a scarred steel bench. Inner-sector yards pay handsomely for clean Spindle braid, provided a visiting captain can either front the brokerage deposit or vouch for the sealed manifest.',
      replies: [
        {
          label: 'Broker the cable manifest',
          needs: { glory: 5 },
          text: 'Your charter seal satisfies the factor. You move two spools onto a departing freighter and pocket a clean brokerage fee.',
          delta: { credits: 55, earned: 55, glory: 1 },
        },
        {
          label: 'Buy a salvage warrant (30 Cr)',
          needs: { credits: 30 },
          text: 'You purchase a licensed warrant for stray tether hardware, earning respect from the ring’s union.',
          delta: { credits: -30, glory: 3 },
        },
        {
          label: 'Decline the trade',
          text: 'You leave the braided spools to the local haulers and keep your hold light for the Drift.',
          delta: {},
        },
      ],
    },
    {
      title: 'The Swaying Spire',
      prose: 'High above the storm deck, Spindle’s riggers gather around an open cargo lock as evening static crackles along the braided cables. Word of your earlier handling on the gantry has circulated quickly through every mess hall along the five-kilometer carbon tether.',
      echo: {
        key: 'spindle_saved_barge',
        prose: 'Because of your decision at the counterweight winch to save the cargo barge, the riggers haul up a sealed canister of refined helium-3 in your honour.',
      },
      replies: [
        {
          label: 'Sell the helium-3 share',
          text: 'You consign the gifted fuel canister to the outbound tender, adding crisp trade credits to your ledger.',
          delta: { credits: 50, earned: 50, glory: 1 },
        },
        {
          label: 'Patch your hull plates',
          text: 'The riggers weld surplus plating over your micrometeorite scars before you cast off.',
          delta: { hull: 15, glory: 1 },
        },
        {
          label: 'Leave a round for the crew',
          text: 'You share the canister’s value with the winch team, earning warm cheers down the tether.',
          delta: { glory: 3 },
        },
      ],
    },
    {
      title: 'Tether Release',
      prose: 'Winch-boss Taro walks your keel one last time as Spindle’s release clamps hum. Storm lightning flickers far below in Veyra’s cloudtops, and a narrow gap in the ring debris opens for a clean departure burn or one last local errand.',
      replies: [
        {
          label: 'Run a debris-clearing burn',
          text: 'You sweep loose slag out of the mooring lane with your bow thrusters, earning a small lane-clearing bounty.',
          delta: { shield: -10, credits: 35, earned: 35, glory: 1 },
        },
        {
          label: 'Purchase a quick seal-kit (15 Cr)',
          needs: { credits: 15 },
          text: 'Riggers pack your forward seams with fresh carbon sealant before you slip the tether.',
          delta: { credits: -15, hull: 12 },
        },
        {
          label: 'Cast off on schedule',
          text: 'The clamps snap open and your corvette glides smoothly back into Veyra Drift.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  mere: [
    {
      title: 'Crack in the Shelf',
      prose: 'Mere’s methane pack-ice groans beneath your landing struts as Dome-warden Ossa greets you inside a frost-rimmed airlock. A spreading pressure fracture threatens Sub-Dome Three’s lower seals, and she urgently needs either sealant foam funds or skilled welding hands from your crew.',
      replies: [
        {
          label: 'Fund sealant foam (30 Cr)',
          needs: { credits: 30 },
          text: 'Ossa dispatches a foam-sled immediately. The fracture seals tight before the brine-sea can flood the lower gallery.',
          delta: { credits: -30, glory: 2 },
          flag: 'mere_sealed_dome',
          note: 'Funded sealant foam to save Sub-Dome Three on Mere.',
        },
        {
          label: 'Lend ship welders',
          text: 'Your crew strips spare bracing from your hull to shore up the dome’s ribs, winning Ossa’s lasting gratitude.',
          delta: { hull: -10, glory: 3 },
          flag: 'mere_sealed_dome',
          note: 'Lent hull bracing and welders to seal Sub-Dome Three on Mere.',
        },
        {
          label: 'Keep your crew aboard',
          text: 'You hold your berth and let the dome’s own maintenance teams handle the creeping ice.',
          delta: {},
        },
      ],
    },
    {
      title: 'The Brine Market',
      prose: 'Beneath glowing bathysphere lamps, ice-harvesters lay out baskets of luminous thermal-vent pearls on the slushy apron. A quiet trader offers to split the margin if you buy a crate for the inner ports, though Mere’s warden watches the apron closely.',
      replies: [
        {
          label: 'Trade a pearl crate (35 Cr)',
          needs: { credits: 35 },
          text: 'You buy the crate and immediately clear it through a waiting courier bond, netting 30 Credits in clean profit.',
          delta: { credits: 30, earned: 30, glory: 1 },
        },
        {
          label: 'Report untaxed pearls',
          text: 'Warden Ossa confiscates the smuggled baskets and pays your ship a modest informer’s stipend.',
          delta: { credits: 25, earned: 25, glory: 0 },
        },
        {
          label: 'Browse without buying',
          text: 'You admire the pale luminescence of the vent pearls and keep your credits in reserve.',
          delta: {},
        },
      ],
    },
    {
      title: 'Hydrophone Ghost',
      prose: 'A blind acoustic technician sits beside a wall of clicking hydrophone dials, listening to a rhythmic knocking three kilometers beneath the ice. She asks if your corvette can spare a shield-battery charge to power a deep sonar ping into the dark trench.',
      replies: [
        {
          label: 'Power the deep sonar ping',
          text: 'Your capacitor surges and the hydrophones map a vast thermal cavern below, earning praise from the science desk.',
          delta: { shield: -12, glory: 3 },
          flag: 'mere_sonar_drop',
          note: 'Powered a deep sonar ping beneath Mere’s methane ice.',
        },
        {
          label: 'Record the signal for log',
          text: 'You copy the eerie knocking onto your ship’s slate for the Charter archives.',
          delta: { glory: 1 },
        },
        {
          label: 'Leave the deep undisturbed',
          text: 'Some echoes beneath the ice are better left unanswered. You step back to the landing apron.',
          delta: {},
        },
      ],
    },
    {
      title: 'Warmth Under the Ice',
      prose: 'Steam vents hiss across the landing shelf as Mere’s shift-bell chimes softly through the frozen mist. Warden Ossa approaches your boarding ramp carrying a heavy brass-bound locker from the dome’s deep reserve, nodding warmly toward your ship’s open cargo hatch.',
      echo: {
        key: 'mere_sealed_dome',
        prose: 'Because of your decision to help seal Sub-Dome Three, Warden Ossa opens Mere’s emergency reserve locker for your crew.',
      },
      replies: [
        {
          label: 'Take a reserve shield cell',
          text: 'Your engineer slots the cold-forged capacitor straight into the main bus, restoring shield capacity.',
          delta: { shield: 25 },
        },
        {
          label: 'Accept brine-fuel credits',
          text: 'Ossa transfers a tidy fuel-rebate from the dome’s treasury directly to your charter account.',
          delta: { credits: 50, earned: 50, glory: 1 },
        },
        {
          label: 'Ask for a charter note',
          text: 'She countersigns your logbook with Mere’s official seal, boosting your standing in the Drift.',
          delta: { glory: 3 },
        },
      ],
    },
    {
      title: 'Breakwater Lift',
      prose: 'Thick ice-fog settles around the bathysphere domes as your main thrusters warm for ascent. A local ice-pilot offers to guide your bow through a narrow thermal updraft that saves fuel, or you can climb straight through the sleet on your own.',
      replies: [
        {
          label: 'Hire the ice-pilot (15 Cr)',
          needs: { credits: 15 },
          text: 'The pilot threads your corvette cleanly through the warm vent plume, topping off your shield coils.',
          delta: { credits: -15, shield: 15, glory: 1 },
        },
        {
          label: 'Carry mail to the Drift',
          needs: { glory: 6 },
          text: 'Ossa entrusts you with sealed diplomatic pouches, paying a crisp courier advance.',
          delta: { credits: 40, earned: 40, glory: 1 },
        },
        {
          label: 'Climb through the sleet',
          text: 'You punch upward on raw thrust, shaking frost from your wings as Mere’s domes shrink below.',
          delta: { hull: -5, glory: 1 },
        },
      ],
    },
  ],

  ash: [
    {
      title: 'Cinder Squall',
      prose: 'A red flare-wind sweeps stinging iron dust across Ash’s basalt landing pad as your struts settle into warm, shifting slag. Ash-factor Kael shouts over the howling gale, offering armored storm-shutters for coin while warning that exposed shields will scour fast.',
      replies: [
        {
          label: 'Rent storm-shutters (25 Cr)',
          needs: { credits: 25 },
          text: 'Heavy slag-plates lock over your bow. Your ship rides out the cinder squall without a scratch.',
          delta: { credits: -25, glory: 1 },
          flag: 'ash_paid_shutters',
          note: 'Rented armored storm-shutters during a cinder squall on Ash.',
        },
        {
          label: 'Ride it out on shields',
          text: 'Your deflectors crackle orange as they burn away the iron grit, leaving your coils drained.',
          delta: { shield: -18, glory: 1 },
        },
        {
          label: 'Hover clear of the pad',
          text: 'You burn thruster fuel above the dust cloud, taking minor grit-scoring along your belly plates.',
          delta: { hull: -10 },
        },
      ],
    },
    {
      title: 'The Glass Sifters',
      prose: 'Deep inside a cooling lava tube, soot-masked sifters uncover a rich vein of optic-grade obsidian lenses prized by inner-sector observatory domes. Redwake scouts have been sniffing around the upper ridge, and the sifters need either a trusted escort or a quick buyer.',
      replies: [
        {
          label: 'Escort the haul to lift',
          needs: { glory: 10 },
          text: 'Your ship’s reputation keeps the scouts at bay. The sifters pay a generous escort bounty.',
          delta: { credits: 75, earned: 75, glory: 2 },
        },
        {
          label: 'Buy a raw lens (40 Cr)',
          needs: { credits: 40 },
          text: 'You secure a flawless obsidian disc for your navigation array, impressing the local guild.',
          delta: { credits: -40, glory: 3 },
        },
        {
          label: 'Advise them to seal the tube',
          text: 'The sifters collapse the mouth of the tunnel until patrol cutters sweep the ridge.',
          delta: { glory: 1 },
        },
      ],
    },
    {
      title: 'The Smoldering Relay',
      prose: 'Half-buried in warm gray ash beyond Pad Two sits an old flare-warning beacon, its copper windings still humming softly with residual charge. Factor Kael says nobody has spared the parts to fix it, though its intact capacitors could easily be stripped.',
      replies: [
        {
          label: 'Repair the flare relay (15 Cr)',
          needs: { credits: 15 },
          text: 'You splice fresh wire into the housing. The beacon’s amber eye blinks alive across the ridge.',
          delta: { credits: -15, glory: 3 },
          flag: 'ash_repaired_relay',
          note: 'Repaired the flare-warning relay on Ash.',
        },
        {
          label: 'Salvage the capacitor',
          text: 'You pull the intact power cell from the slag, boosting your shields and pocketing scrap coin.',
          delta: { shield: 20, credits: 25, earned: 25 },
        },
        {
          label: 'Log its coordinates',
          text: 'You mark the half-buried beacon on your chart and leave it to the wind.',
          delta: {},
        },
      ],
    },
    {
      title: 'Clear Lenses',
      prose: 'The dying red star dips low behind Ash’s jagged ridge, bathing the soot-dark landing pads in deep ember light. A small delegation of brass-masked sifters waits quietly beside your boarding ramp with a heavy velvet-wrapped crate tucked securely beneath their arms.',
      echo: {
        key: 'ash_repaired_relay',
        prose: 'Because of your decision to repair the flare-warning relay, the sifters spotted a solar squall early and saved a full kiln of optic glass.',
      },
      replies: [
        {
          label: 'Claim a finder’s share',
          text: 'The sifters press a heavy pouch of trade credits into your hand for saving their kiln.',
          delta: { credits: 65, earned: 65, glory: 1 },
        },
        {
          label: 'Accept kiln-cured armor',
          text: 'They fit fused basalt-glass plates over your scoured hull seams.',
          delta: { hull: 20, glory: 1 },
        },
        {
          label: 'Take only their thanks',
          text: 'You refuse payment, and the sifters spread word of your name across Cinder Verge.',
          delta: { glory: 4 },
        },
      ],
    },
    {
      title: 'Flare Horizon',
      prose: 'Before your corvette breaks orbit, Factor Kael warns that raider wings have been stalking the Verge beacons under cover of heavy solar static. He offers either a quick shield-tuning on the pad or a sealed slag-manifest bound for the inner ports.',
      replies: [
        {
          label: 'Take the slag-manifest',
          text: 'You sign for a priority ore-ledger and collect an immediate dispatch advance.',
          delta: { credits: 45, earned: 45, glory: 1 },
        },
        {
          label: 'Tune deflectors (20 Cr)',
          needs: { credits: 20 },
          text: 'Kael’s techs scrub the iron dust from your emitter rings, restoring crisp shield output.',
          delta: { credits: -20, shield: 22 },
        },
        {
          label: 'Boost straight for orbit',
          text: 'You ignite main engines and leave the ember-lit ridges of Ash behind.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  forge: [
    {
      title: 'Slag-Tug Jam',
      prose: 'Arc-furnaces flare bright orange across Forge’s hollowed iron moon as you approach Bay One. Master-smith Dren’s heavy ore-tug has fouled its magnetic grapple right across the main smelter lane, trapping three glowing crucibles of cooling alloy out in the dark.',
      replies: [
        {
          label: 'Nudge it clear with your prow',
          text: 'You brace your forward hull against the tug and push it clear, denting plates but saving the pour.',
          delta: { hull: -12, glory: 3 },
          flag: 'forge_cleared_tug',
          note: 'Cleared a fouled slag-tug with your prow at Forge.',
        },
        {
          label: 'Hire a crane-burn (30 Cr)',
          needs: { credits: 30 },
          text: 'You bankroll an emergency gantry burn that lifts the tug out of the smelter lane.',
          delta: { credits: -30, glory: 2 },
          flag: 'forge_cleared_tug',
          note: 'Paid for a crane-burn to clear the smelter lane at Forge.',
        },
        {
          label: 'Hold outside the lane',
          text: 'You drift clear until local tugs slowly drag the crippled barge aside.',
          delta: {},
        },
      ],
    },
    {
      title: 'Arc-Furnace Auction',
      prose: 'Beneath roaring orbital gantries, Forge smelters hammer out a fresh lot of tempered armor ingots before the inner-sector Guild ships arrive on schedule. Master-smith Dren opens the public bidding to any visiting captain with ready coin or fresh salvage coordinates.',
      replies: [
        {
          label: 'Bid on hull plating (50 Cr)',
          needs: { credits: 50 },
          text: 'Slag-welders rivet hot-rolled iron plates onto your flanks, toughening your corvette for Verge battles.',
          delta: { credits: -50, hull: 25, glory: 2 },
        },
        {
          label: 'Trade salvage coordinates',
          text: 'You sell deep-Verge wreck bearings to the smelters for a clean brokerage payout.',
          delta: { credits: 45, earned: 45, glory: 1 },
        },
        {
          label: 'Watch the auction',
          text: 'You study the smelters’ prices and keep your credits untouched.',
          delta: {},
        },
      ],
    },
    {
      title: 'The Apprentice’s Gauge',
      prose: 'Behind a tall stack of cooling coils, a soot-streaked apprentice displays a hand-built plasma regulator she calibrated off the main furnace. She begs for a live ship bus to test its spike tolerance before Master-smith Dren discovers and confiscates it.',
      replies: [
        {
          label: 'Run a live test burn',
          text: 'The regulator whines high and scorches a shield relay, yet the data thrills the young smith.',
          delta: { shield: -12, glory: 2 },
          flag: 'forge_tested_gauge',
          note: 'Tested an apprentice’s experimental plasma regulator at Forge.',
        },
        {
          label: 'Report the unlicensed mod',
          text: 'Dren fines the apprentice and rewards your compliance with a small inspection stipend.',
          delta: { credits: 25, earned: 25 },
        },
        {
          label: 'Tell her to shelve it',
          text: 'You advise caution and walk back toward the main foundry deck.',
          delta: {},
        },
      ],
    },
    {
      title: 'Master-Smith’s Mark',
      prose: 'Sparks cascade across the drydock floor as Master-smith Dren steps out from the main foundry carrying a glowing iron stamp in his gauntleted hand. Every crane operator along Bay One pauses to watch the old smith approach your ship’s boarding ramp.',
      echo: {
        key: 'forge_cleared_tug',
        prose: 'Because of your decision to clear the fouled slag-tug from the smelter lane, Master-smith Dren awards your hull the Forge Guild’s priority mark.',
      },
      replies: [
        {
          label: 'Claim lane-clearance bounty',
          text: 'Dren pays out the full smelter-guild bounty directly to your charter account.',
          delta: { credits: 65, earned: 65, glory: 1 },
        },
        {
          label: 'Request free dockside plating',
          text: 'Foundry crews hammer fresh armor across your ribs without charging a single credit.',
          delta: { hull: 22 },
        },
        {
          label: 'Ask for a Guild letter',
          text: 'Dren seals a formal commendation that carries weight at every shipyard in the Verge.',
          delta: { glory: 4 },
        },
      ],
    },
    {
      title: 'Ember Departure',
      prose: 'Cooling slag trails glowing orange ribbons into the black as Forge’s traffic tower clears your departure vector. Before you clear the outer smelter rings, a dockside dispatch clerk hails you with one last ore-sample pouch or a quick shield top-off.',
      replies: [
        {
          label: 'Haul an ore-sample pouch',
          text: 'You stow the sealed assay box and collect a crisp courier fee.',
          delta: { credits: 40, earned: 40, glory: 1 },
        },
        {
          label: 'Top off shield coils (20 Cr)',
          needs: { credits: 20 },
          text: 'Foundry arcs charge your capacitors to humming readiness for the deep Verge.',
          delta: { credits: -20, shield: 20 },
        },
        {
          label: 'Ignite for open space',
          text: 'You angle away from the roaring furnaces and set course for the outer beacons.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  haven: [
    {
      title: 'The Salt-Lantern Gate',
      prose: 'Haven’s basalt cavern-asteroid opens like a quiet stone harbor at the very edge of charted space. Harbourmaster Mira, a retired starfarer carrying a worn brass spyglass, checks your transponder and asks what drives a corvette so far past Cinder Verge.',
      replies: [
        {
          label: 'Declare your Charter quest',
          needs: { glory: 12 },
          text: 'Mira’s eyes soften at the old ambition. She waves berth fees and logs your arrival with honour.',
          delta: { glory: 3 },
          flag: 'haven_honest_charter',
          note: 'Declared your Starfarer’s Charter quest to Harbourmaster Mira at Haven.',
        },
        {
          label: 'Pay quiet berthage (20 Cr)',
          needs: { credits: 20 },
          text: 'Mira pockets the coin, assigns you a sheltered cavern slip, and asks no further questions.',
          delta: { credits: -20, glory: 1 },
        },
        {
          label: 'Say you are passing through',
          text: 'You keep your own counsel and moor quietly beneath the salt-lanterns.',
          delta: {},
        },
      ],
    },
    {
      title: 'Archivist’s Ledger',
      prose: 'Inside Haven’s quiet lantern gallery, a patient archivist inks the fates of outer-rim ships onto heavy linen pages. She pays fair coin for verified flight logs from the Verge, and also sells hand-drawn charts of uncharted shoals beyond the beacons.',
      replies: [
        {
          label: 'Sell verified flight logs',
          text: 'Your sensor sweeps fill three blank margins in her ledger, earning a generous archival fee.',
          delta: { credits: 55, earned: 55, glory: 2 },
        },
        {
          label: 'Buy an outer-rim chart (35 Cr)',
          needs: { credits: 35 },
          text: 'The inked shoal-bearings sharpen your navigation, raising your standing among free captains.',
          delta: { credits: -35, glory: 3 },
        },
        {
          label: 'Keep your logs private',
          text: 'You thank the archivist and leave your sensor records locked inside your helm.',
          delta: {},
        },
      ],
    },
    {
      title: 'The Quiet Infirmary',
      prose: 'Three wounded sector patrol crewers rest inside Haven’s quiet cavern clinic after a brutal skirmish near the border beacons. The duty medic says they are running dangerously short on cryo-salve and shield-grade power cells to keep the ward’s life-support steady.',
      replies: [
        {
          label: 'Fund clinic supplies (35 Cr)',
          needs: { credits: 35 },
          text: 'You settle the clinic’s supply tab in full. The medic breathes a sigh of relief.',
          delta: { credits: -35, glory: 4 },
          flag: 'haven_aided_clinic',
          note: 'Funded cryo-salve and supplies for Haven’s infirmary.',
        },
        {
          label: 'Transfer shield power',
          text: 'Your crew links cables to the clinic’s battery bank, steadying the ward’s monitors.',
          delta: { shield: -20, glory: 3 },
          flag: 'haven_aided_clinic',
          note: 'Transferred shield power to stabilize Haven’s infirmary.',
        },
        {
          label: 'Offer words of luck',
          text: 'You wish the crewers a swift recovery and return to the cavern quay.',
          delta: {},
        },
      ],
    },
    {
      title: 'Lanterns in the Cavern',
      prose: 'Salt-lanterns sway gently above the dark cavern water as you prepare your sleek corvette for the long return flight toward Kepler Sector. Harbourmaster Mira approaches your main airlock alongside a uniformed patrol officer carrying a heavy, sealed brass dispatch box.',
      echo: {
        key: 'haven_aided_clinic',
        prose: 'Because of your decision to resupply Haven’s quiet infirmary, the recovering patrol crewers pooled their hazard-pay chits to honour your hull.',
      },
      replies: [
        {
          label: 'Accept their hazard-pay purse',
          text: 'You accept the patrol’s pooled purse with a salute, adding welcome bounty credits to your ledger.',
          delta: { credits: 70, earned: 70, glory: 1 },
        },
        {
          label: 'Take a patrol shield cell',
          text: 'The officer hands over a military-grade capacitor that restores your shield array.',
          delta: { shield: 25 },
        },
        {
          label: 'Decline coin for honour',
          text: 'You tell them to keep their pay; word of your refusal echoes all the way back to Kepler.',
          delta: { glory: 4 },
        },
      ],
    },
    {
      title: 'Edge of the Chart',
      prose: 'Captain Mira walks you out to the basalt airlock, gazing quietly across the starless rift stretching far beyond Cinder Verge. Before your main thrusters carry you homeward toward the Charter Board, she offers one final piece of seasoned starfarer counsel.',
      replies: [
        {
          label: 'Accept a return courier pouch',
          text: 'You stow Mira’s sealed letter for the inner sectors, earning a crisp dispatch fee.',
          delta: { credits: 45, earned: 45, glory: 1 },
        },
        {
          label: 'Patch hull at the quay (25 Cr)',
          needs: { credits: 25 },
          text: 'Haven’s dockhands weld fresh basalt-weave strips over your bruised plating.',
          delta: { credits: -25, hull: 20 },
        },
        {
          label: 'Salute and depart',
          text: 'You sound your chime once in the cavern and turn your bow back toward the stars.',
          delta: { glory: 2 },
        },
      ],
    },
  ],
};
