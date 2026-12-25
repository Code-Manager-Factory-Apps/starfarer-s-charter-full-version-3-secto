// First port and first six open-space encounters. Prose is kept in the same
// close, practical captain's-log voice as the approved prototype.
export const kepler = [
  {
    title: 'A berth at Kepler Reach',
    prose: 'Kepler Reach hangs above Meridian like a lit wheel, its old orbital docks patched with newer steel. The port authority has already tagged your ship as “unproven,” which is a polite way of saying they expect you to leave a mess. A tired dockmaster offers a berth anyway, then watches to see whether you treat the welcome as a debt or a beginning.',
    replies: [
      { label: 'Thank the dockmaster and lend a hand', text: 'You help secure a loose cargo line before asking for anything. The gesture is small, but the dock crews remember who noticed the danger first.', delta: { glory: 1 }, flag: 'kepler_helped_dock', note: 'Helped secure the Reach cargo line' },
      { label: 'Pay the standard berth fee', text: 'The transaction is clean and quick. The dockmaster stamps your papers and points out the repair gantry without pretending you are friends.', delta: { credits: -12, glory: 1 } },
      { label: 'Offer a generous tip · Needs Credits 25', text: 'A few extra credits keep the night shift paid through a delayed supply run. The dockmaster makes sure your ship is first on the repair queue.', needs: { credits: 25 }, delta: { credits: -25, glory: 2 }, flag: 'kepler_tipped', note: 'Tipped the night shift at Kepler Reach' },
    ],
  },
  {
    title: 'The missing pressure seals',
    prose: 'A mechanic named Ilyan has a crew waiting in a half-pressurized work bay. Their replacement seals vanished between the customs desk and the yard lift. Ilyan does not ask you to solve a grand mystery; they ask for ten minutes and a ship that can carry a crate across the port without making the paperwork worse.',
    replies: [
      { label: 'Run the seals to the work bay', text: 'You make the short delivery and stay while the crew checks each seal. Their relief is plain, and their thanks comes with a practical tip about a quiet route out of the system.', delta: { glory: 1, credits: 8 }, flag: 'kepler_seals', note: 'Delivered Ilyan’s pressure seals' },
      { label: 'Buy a replacement crate · Needs Credits 25', text: 'The yard vendor had a spare set all along. Paying for it costs more than the flight, but the waiting crew can return to work before their air runs thin.', needs: { credits: 25 }, delta: { credits: -25, glory: 2 }, flag: 'kepler_bought_seals', note: 'Bought replacement seals for Ilyan’s crew' },
    ],
  },
  {
    title: 'A familiar wrench',
    prose: 'At the outer gantry, Ilyan catches sight of the old wrench clipped to your console. It belonged to a pilot who once covered a Reach evacuation route, and the mechanic recognizes the worn blue grip. They ask whether you knew that pilot, then add that a tool can carry a promise farther than its owner ever managed to travel.',
    echo: { key: 'kepler_seals', prose: 'Because of your decision at Ilyan’s work bay, the mechanic trusts you with the wrench’s story and its unfinished promise.' },
    replies: [
      { label: 'Promise to keep the route open', text: 'You take the promise without claiming you can control what comes next. Ilyan writes your call sign beside the old evacuation coordinates.', delta: { glory: 2 }, flag: 'kepler_route_promise', note: 'Promised Ilyan to keep the evacuation route open' },
      { label: 'Return the wrench to the crew', text: 'The wrench belongs with the people who still work that route. Ilyan accepts it carefully and gives you a hand-marked chart in return.', delta: { credits: 10, glory: 1 }, flag: 'kepler_wrench_returned', note: 'Returned the wrench to the Reach crew' },
    ],
  },
  {
    title: 'Night market arithmetic',
    prose: 'The market ring is closing for the local night, though three stalls remain bright beneath patched awnings. A food trader is short on cold-storage power; a courier has a sealed parcel and no time to wait for the next shuttle. Both offers are modest. Neither person calls their problem an emergency, which is how you know they have already tried everything else.',
    replies: [
      { label: 'Carry the parcel to the shuttle desk', text: 'The parcel arrives intact, and the courier pays the agreed fare without bargaining over the last credit. You learn which desk will still answer a hail after midnight.', delta: { credits: 22 }, flag: 'kepler_parcel', note: 'Carried a night-market parcel to the shuttle desk' },
      { label: 'Buy the trader’s remaining food stock · Needs Credits 25', text: 'You take the crates aboard at a fair price. The trader can close the stall and the food will keep on your ship until a hungry crew needs it.', needs: { credits: 25 }, delta: { credits: -25, glory: 1 }, flag: 'kepler_food', note: 'Bought the night market’s remaining food stock' },
    ],
  },
  {
    title: 'A beacon with no owner',
    prose: 'A little maintenance beacon near the port flashes a hand-built sequence instead of its registered signal. The crew who installed it years ago have scattered, but the pattern still marks a safe approach through the debris field. The port asks you to wipe the unauthorized code. The tug pilots ask you to leave their one reliable warning alone.',
    replies: [
      { label: 'Keep the beacon’s safe approach active', text: 'You log the code as a local hazard marker and leave the warning where working pilots can see it. The port authority sighs, then quietly updates its own chart.', delta: { glory: 2 }, flag: 'kepler_beacon_kept', note: 'Kept the old safe-approach beacon active' },
      { label: 'Clear the code and restore the registry', text: 'The beacon returns to official service, with a clean signal and a clean audit trail. The tug pilots will have to rely on their own marks now.', delta: { credits: 12 }, flag: 'kepler_beacon_cleared', note: 'Restored the beacon to the port registry' },
    ],
  },
  {
    title: 'Departure window',
    prose: 'Your departure slot opens as the Reach turns its bright side toward the system. The dockmaster checks the hull once, then asks what kind of captain the lane should expect. There is no grand speech waiting here, only one last choice about how the port will remember your first visit when the next distress call comes in.',
    echo: { key: 'kepler_helped_dock', prose: 'Because you helped the dock crews at arrival, the Reach sends a line crew to see you off and marks your ship as a trusted visitor.' },
    replies: [
      { label: 'Leave a useful chart with the dock crews', text: 'You share your updated approach notes before clearing the berth. The next pilot will have a little more room to make a good decision.', delta: { glory: 1 }, flag: 'kepler_chart_left', note: 'Left updated approach notes for Kepler Reach' },
      { label: 'Take the open lane and go', text: 'You thank the port, close the channel, and let the ship’s wake be your answer. Kepler Reach shrinks behind you without asking for a promise.', delta: { credits: 8 } },
    ],
  },
];

export const keplerEvents = {
  e00: [
    { title: 'Distress beacon: Kestrel', prose: 'A clipped voice repeats a freighter call sign between bursts of static. The Kestrel is venting coolant and has lost its steering thrusters, but its crew has isolated the leak. They need a tow line or enough parts to restore control before the beacon battery dies.', replies: [
      { label: 'Tow the freighter clear', text: 'Your ship takes the strain while the Kestrel crew bring their thrusters back online. They send a compact salvage fee and a clear thank-you.', delta: { credits: 35, glory: 2 }, flag: 'event_kestrel_helped', note: 'Towed the Kestrel clear of the debris lane' },
      { label: 'Transfer a parts crate · Needs Credits 25', text: 'The replacement couplings fit. The Kestrel can steer again, and the crew give you the location of a quiet refuel stop.', needs: { credits: 25 }, delta: { credits: -25, glory: 3 }, flag: 'event_kestrel_parts', note: 'Sent replacement parts to the Kestrel' },
    ] },
  ],
  e01: [
    { title: 'Trader hail: fair weight', prose: 'A trader called Sella hails with a hold full of sealed water filters. Her regular buyer has gone quiet, and she would rather sell at a modest price than carry the shipment through another raider-marked lane. She offers a manifest and asks you to verify the seals before making an offer.', replies: [
      { label: 'Buy the shipment · Needs Credits 25', text: 'The seals check out. Sella transfers the filters and a clean receipt; the shipment should be easy to place at the next inhabited port.', needs: { credits: 25 }, delta: { credits: -25, earned: 40 }, flag: 'event_sella_filters', note: 'Bought Sella’s verified water-filter shipment' },
      { label: 'Share a safe route and pass', text: 'You send Sella your current hazard marks. She can keep her cargo and still leave by a safer lane, so she logs your call sign with the route.', delta: { glory: 1 }, flag: 'event_sella_route', note: 'Shared a safe lane with trader Sella' },
    ] },
  ],
  e02: [
    { title: 'Derelict signal: Lantern Nine', prose: 'The derelict is a courier pod tumbling slowly, its transponder still making the patient three-note call of Lantern Nine. No life signs answer your ping. Its outer shell is intact, and a handwritten warning has been scratched beside the hatch: “cargo belongs to the evacuees.”', replies: [
      { label: 'Recover the sealed navigation core', text: 'You leave the personal effects untouched and retrieve the navigation core. Its old route record is valuable to the chart office.', delta: { credits: 28 }, flag: 'event_lantern_core', note: 'Recovered Lantern Nine’s navigation core' },
      { label: 'Mark the pod and leave it intact', text: 'You transmit the location to the nearest aid station and record the warning in your log. Whoever owns the cargo will know where to find it.', delta: { glory: 2 }, flag: 'event_lantern_respected', note: 'Preserved Lantern Nine for its evacuee owners' },
    ] },
  ],
  e03: [
    { title: 'Customs patrol: inspection light', prose: 'A customs cutter paints your hull with a pale inspection beam. Their officer has found a mismatched cargo timestamp, a harmless clerical error that could still hold you in orbit for hours. The officer sounds tired rather than hostile and asks whether you can help reconcile the manifest.', replies: [
      { label: 'Open the manifest and cooperate', text: 'The records line up once the old transponder time is corrected. The cutter clears you and shares a notice about a recently closed lane.', delta: { glory: 1 }, flag: 'event_customs_open', note: 'Cooperated with the customs manifest check' },
      { label: 'Settle the filing discrepancy · Needs Credits 25', text: 'The expedited filing fee gets the error corrected before the patrol shift changes. Your departure is immediate, though the officer remembers the tidy paperwork.', needs: { credits: 25 }, delta: { credits: -25 }, flag: 'event_customs_fee', note: 'Paid to expedite a customs filing correction' },
    ] },
  ],
  e04: [
    { title: 'Drifting cargo', prose: 'A string of cargo pods drifts just outside a marked shipping lane. Their beacon reports an automated separation after a hard maneuver, and the nearest tug is still a long way off. One pod is clearly tagged for a clinic; the others carry ordinary machine stock and can wait.', replies: [
      { label: 'Guide the clinic pod to a stable orbit', text: 'You nudge the medical pod into a safe holding pattern and broadcast its coordinates. The clinic confirms receipt and posts a small recovery reward.', delta: { credits: 20, glory: 2 }, flag: 'event_clinic_pod', note: 'Guided a clinic supply pod to safety' },
      { label: 'Secure the machine stock', text: 'You latch the untended machine pods to your tow frame. Their owner can reclaim them at a proper port, and your manifest records the recovery fee.', delta: { credits: 24 }, flag: 'event_machine_pods', note: 'Secured drifting machine stock for its owner' },
    ] },
  ],
  e05: [
    { title: 'Unregistered contact', prose: 'A small ship shadows your wake without broadcasting a registry code. Its pilot finally opens a narrowbeam channel and says their nav computer has lost the local star fixes. They are not asking for fuel or escort, only a clean bearing and a few minutes without being mistaken for a threat.', replies: [
      { label: 'Send a bearing and hold position', text: 'You give the pilot a fresh fix and keep your weapons cold. Their ship turns toward the nearest beacon, then sends a grateful ping before fading from scope.', delta: { glory: 2 }, flag: 'event_contact_helped', note: 'Helped an unregistered pilot find a safe bearing' },
      { label: 'Request a route fee · Needs Glory 4', text: 'The pilot pays a small navigation fee and confirms the bearing before leaving. The exchange is professional, though no one mistakes it for charity.', needs: { glory: 4 }, delta: { credits: 18 }, flag: 'event_contact_fee', note: 'Charged a route fee to the unregistered pilot' },
    ] },
  ],
};
