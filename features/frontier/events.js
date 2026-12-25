export const eventDecks = {
  e10: [
    {
      title: 'Frozen Escape Pod',
      prose: 'A frost-rimed escape pod tumbles slowly through a drifting belt of methane ice, its emergency strobe blinking amber against the dark. Inside, a stranded rig-medic taps urgently on the viewport while sharp ice shards rattle steadily against your forward shields.',
      replies: [
        {
          label: 'Tractor the pod aboard',
          text: 'Your grappling arm snags the pod through the ice-hail. The grateful medic transfers a rescue stipend and shares spare medical salve.',
          delta: { hull: -6, credits: 35, earned: 35, glory: 3 },
          flag: 'veyra_pod_rescue',
          note: 'Pulled a stranded rig-medic’s escape pod out of Veyra ice.',
        },
        {
          label: 'Beam shield warmth and tow (20 Cr)',
          needs: { credits: 20 },
          text: 'You fire a stabilizing drone and guide the pod to clear space without risking a single hull plate.',
          delta: { credits: -20, glory: 4 },
          flag: 'veyra_pod_rescue',
          note: 'Stabilized and towed a frozen escape pod to safety in Veyra Drift.',
        },
        {
          label: 'Relay coordinates to Spindle',
          text: 'You log the beacon’s drift vector on the open rescue band and clear the ice belt.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  e11: [
    {
      title: 'The Saffron Barge',
      prose: 'Merchant cruiser Gilded Moth hails you on a narrow tight-beam frequency from the cold shadow of a shattered moonlet. Her captain reports a fouled jump-coil and offers either a cut-rate crate of Veyra frost-saffron or an emergency shield battery swap.',
      replies: [
        {
          label: 'Broker her saffron crate (40 Cr)',
          needs: { credits: 40 },
          text: 'You clear her manifest through your charter transponder and move the spice bond immediately for a 35 Credit profit.',
          delta: { credits: 35, earned: 35, glory: 1 },
        },
        {
          label: 'Buy a spare shield cell (25 Cr)',
          needs: { credits: 25 },
          text: 'The trader transfers a fresh cold-cell across on a tether line, topping off your deflectors.',
          delta: { credits: -25, shield: 22 },
        },
        {
          label: 'Trade sector gossip only',
          text: 'You warn her about patrol lanes near the West Gate and part ways on friendly terms.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  e12: [
    {
      title: 'Ghost Dredger',
      prose: 'A gutted ice-dredger drifts silently without running lights, its forward cargo bay peeled open like a split seed-pod. Your active scanner catches a faint capacitor pulse deep inside the frozen superstructure alongside jagged ribs of twisted, frost-coated hull steel plating.',
      replies: [
        {
          label: 'Send a salvage grapple',
          text: 'Your crew reels in a sealed alloy locker and a half-charged shield coil, scraping your prow on a loose girder.',
          delta: { hull: -8, credits: 45, earned: 45, shield: 12 },
        },
        {
          label: 'Scan the black box cleanly',
          needs: { glory: 6 },
          text: 'Your experienced helm holds station at safe range, downloading insurance telemetry worth a tidy archive bounty.',
          delta: { credits: 40, earned: 40, glory: 2 },
        },
        {
          label: 'Mark hazard and steer clear',
          text: 'You broadcast a navigation warning for passing haulers and keep your hull intact.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  e13: [
    {
      title: 'Veyra Customs Cutter',
      prose: 'A sleek blue-hulled Veyra Customs cutter sweeps your bow with sharp lidar beams, ordering your corvette to cut main thrust immediately. Inspector Corren hails on priority band, demanding either an outer-lane transit toll or proof of recognized Starfarer charter standing.',
      replies: [
        {
          label: 'Present Charter standing',
          needs: { glory: 8 },
          text: 'Corren reviews your commendations, snaps a crisp salute, and waves you through without a single credit paid.',
          delta: { glory: 2 },
          flag: 'veyra_customs_cleared',
          note: 'Cleared Veyra Customs inspection on Charter standing.',
        },
        {
          label: 'Pay outer-lane toll (25 Cr)',
          needs: { credits: 25 },
          text: 'You wire the standard Drift transit fee. Corren stamps your transponder and breaks lock.',
          delta: { credits: -25 },
        },
        {
          label: 'Burn past on full shields',
          text: 'You slam main engines forward; warning bolts graze your stern deflectors before you outrun her.',
          delta: { shield: -18, hull: -6 },
        },
      ],
    },
  ],

  e14: [
    {
      title: 'Unclaimed Tether Pods',
      prose: 'Three pressurized cargo pods tumble in a slow helix across the shipping lane, their beacon tags sheared cleanly away by stray ice. Your sensors detect refined tungsten rods inside two pods and a volatile coolant leak hissing from the third.',
      replies: [
        {
          label: 'Haul the two intact pods',
          text: 'You clamp onto the clean tungsten canisters and log them as lawful drift salvage.',
          delta: { credits: 50, earned: 50, glory: 1 },
          flag: 'veyra_cargo_claim',
          note: 'Recovered unclaimed tungsten cargo pods in Veyra Drift.',
        },
        {
          label: 'Vent the leaking pod safely',
          text: 'A surgical plasma burst clears the hazard from the lane, though splash-back scorches your shields.',
          delta: { shield: -10, credits: 30, earned: 30, glory: 2 },
        },
        {
          label: 'Leave the salvage untouched',
          text: 'You report the drifting pods to the nearest beacon and continue on your vector.',
          delta: {},
        },
      ],
    },
  ],

  e15: [
    {
      title: 'Ice-Shadow Ambush',
      prose: 'Two darkened raider hulls slip silently out from behind a towering methane berg, jamming your comms and locking plasma rails straight onto your bow! Their wing-leader demands half your cargo hold or a fight right here in the drifting ice.',
      replies: [
        {
          label: 'Return fire and break lock',
          text: 'Your batteries hammer their lead wingman while shield arcs absorb their opening salvo, driving the pair back into the bergs.',
          delta: { shield: -20, hull: -10, credits: 55, earned: 55, glory: 3 },
          flag: 'veyra_ambush_fought',
          note: 'Fought off an Ice-Shadow raider ambush in Veyra Drift.',
        },
        {
          label: 'Outmaneuver through the ice',
          needs: { glory: 10 },
          text: 'You thread a razor-thin gap between two tumbling bergs, leaving the heavier raiders tumbling in your wake.',
          delta: { shield: -8, glory: 2 },
        },
        {
          label: 'Jettison decoy coin (35 Cr)',
          needs: { credits: 35 },
          text: 'You dump a weighted credit-pod on their sensors and boost clear while they scramble for the bait.',
          delta: { credits: -35 },
        },
      ],
    },
  ],

  e20: [
    {
      title: 'Flare-Struck Courier',
      prose: 'A scorched courier skiff spins helplessly inside a red solar flare-wind, its radiator fins glowing cherry bright against the dark. The pilot begs on open band for either an emergency coolant transfer or a fast tow out of the searing radiation cone.',
      replies: [
        {
          label: 'Tow the skiff out of the flare',
          text: 'Your hull takes heavy thermal blistering as you drag the skiff clear, earning a hero’s payout.',
          delta: { hull: -12, credits: 55, earned: 55, glory: 3 },
          flag: 'cinder_courier_saved',
          note: 'Towed a flare-struck courier skiff out of danger in Cinder Verge.',
        },
        {
          label: 'Share shield coolant (20 Cr)',
          needs: { credits: 20 },
          text: 'You fire a cryo-canister across the gap, stabilizing her reactor without risking your own plating.',
          delta: { credits: -20, glory: 4 },
        },
        {
          label: 'Relay distress to Forge',
          text: 'You boost her faint signal toward Forge traffic control and clear the flare cone.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  e21: [
    {
      title: 'The Slag-Runner',
      prose: 'Independent hauler Iron Kettle hails you from the dark shadow of a cooling cinder-rock, her forward holds crammed full of hot-forged alloy bars. Her skipper wants to offload a bonded ingot pallet fast before Verge raiders pick up her transponder.',
      replies: [
        {
          label: 'Underwrite the alloy pallet (45 Cr)',
          needs: { credits: 45 },
          text: 'You transfer the bond fee and clear the ingots onto your charter ledger for a clean 40 Credit margin.',
          delta: { credits: 40, earned: 40, glory: 1 },
        },
        {
          label: 'Trade hull patches (25 Cr)',
          needs: { credits: 25 },
          text: 'Her deckhands weld spare iron strips over your flanks in exchange for ready coin.',
          delta: { credits: -25, hull: 18 },
        },
        {
          label: 'Wish her a quiet run',
          text: 'You exchange raider sightings and slip back into the soot-lit lane.',
          delta: { glory: 1 },
        },
      ],
    },
  ],

  e22: [
    {
      title: 'Charred Survey Hulk',
      prose: 'A blackened Starfarer survey ship hangs silent above a glowing cinder cloud, its forward vault door still sealed tight against the cold vacuum. Your sensors detect an intact core-log inside, though unstable magnetic slag-mines bob slowly near its shattered stern.',
      replies: [
        {
          label: 'Crack the forward vault',
          text: 'You thread past the mines and pry open the vault, recovering rare survey plates and reserve shield charge.',
          delta: { hull: -10, credits: 60, earned: 60, shield: 15 },
        },
        {
          label: 'Snag the core-log remotely',
          needs: { glory: 12 },
          text: 'Using precision drone hooks, you extract the Starfarer logbook cleanly without disturbing a single mine.',
          delta: { credits: 45, earned: 45, glory: 3 },
        },
        {
          label: 'Chart the minefield',
          text: 'You broadcast warning markers around the hulk so other captains steer clear.',
          delta: { glory: 2 },
        },
      ],
    },
  ],

  e23: [
    {
      title: 'Verge Wardens',
      prose: 'Two heavy Verge patrol gunboats box your flight vector with blinding amber searchlights, demanding an immediate cargo manifest inspection. Warden-captain Vex warns that any unlicensed ships entering Cinder Verge without recognized Charter standing face a steep security bond before proceeding.',
      replies: [
        {
          label: 'Show Starfarer standing',
          needs: { glory: 14 },
          text: 'Vex verifies your high standing, orders the gunboats to stand down, and salutes your passage.',
          delta: { glory: 2 },
          flag: 'cinder_customs_cleared',
          note: 'Passed the Verge Wardens inspection on Charter standing.',
        },
        {
          label: 'Pay security bond (35 Cr)',
          needs: { credits: 35 },
          text: 'You wire the Verge inspection bond and receive a temporary patrol transponder.',
          delta: { credits: -35 },
        },
        {
          label: 'Slip their sensor net',
          text: 'You dive into a hot cinder-plume, taking scorch damage across your shields before breaking clear.',
          delta: { shield: -22, hull: -8 },
        },
      ],
    },
  ],

  e24: [
    {
      title: 'Shattered Ore Train',
      prose: 'A snapped magnetic ore-chain scatters heavy, glowing ingot canisters across your flight path, still radiating fierce orange heat from Forge’s orbital smelters. Salvage beacons blink weakly on two drifting alloy canisters while a third tumbles straight toward your starboard flank.',
      replies: [
        {
          label: 'Net the glowing canisters',
          text: 'You snatch two cooling alloy pods into your cargo cradle, securing a handsome smelter-return bounty.',
          delta: { hull: -6, credits: 60, earned: 60, glory: 1 },
          flag: 'cinder_cargo_claim',
          note: 'Salvaged drifting alloy canisters from a shattered ore train.',
        },
        {
          label: 'Deflect the rogue canister',
          text: 'A sharp shield pulse knocks the spinning pod off course, keeping the lane safe for passing freighters.',
          delta: { shield: -12, glory: 3 },
        },
        {
          label: 'Log the spill for Forge',
          text: 'You transmit the ore-train’s scatter coordinates to the nearest smelter tug.',
          delta: { credits: 20, earned: 20 },
        },
      ],
    },
  ],

  e25: [
    {
      title: 'Cinder-Fang Ambush',
      prose: 'Three unmarked interceptor silhouettes ignite suddenly out of a dense soot cloud, cutting off your jump vector with a ragged, blinding barrage of warning fire! Their wing-leader demands your entire cargo manifest or a sharp duel among the drifting cinders ahead.',
      replies: [
        {
          label: 'Blast through their formation',
          text: 'You punch straight through their center with cannons blazing, crippling their lead hull and claiming a Verge bounty.',
          delta: { shield: -24, hull: -12, credits: 75, earned: 75, glory: 4 },
          flag: 'cinder_ambush_fought',
          note: 'Broke through a Cinder-Fang interceptor ambush in Cinder Verge.',
        },
        {
          label: 'Feint into the flare-wind',
          needs: { glory: 15 },
          text: 'You bait the interceptors into a blinding solar gust and slip away while their sensors white out.',
          delta: { shield: -10, glory: 3 },
        },
        {
          label: 'Drop chaff and ransom (45 Cr)',
          needs: { credits: 45 },
          text: 'You eject a pressurized credit-cask behind a cloud of foil chaff and boost clear.',
          delta: { credits: -45 },
        },
      ],
    },
  ],
};
