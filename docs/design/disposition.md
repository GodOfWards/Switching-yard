# Disposition

What should happen next to a car or block, here, once it has arrived or
its state has changed. Reception, inspection, classification and train
formation are related but distinct processes.

## Rules

- **A car or block may:** continue together; remain as a block; be
  classified; go to an industry; go to storage; go for repair; be
  incorporated into another train; or simply remain where it is.
- **Not moving a car can be the correct decision.**
- **The game decides dispositions**, as a yardmaster's instructions; the
  player carries them out. The player taking over the yardmaster's role
  waits until something needs it (Tom, 2026-12-27, #60), and gets its own
  issue then.
- **Cars aren't sent straight to their ultimate destination track** on
  arrival: the disposition decides the next step only.

- **Placeholder rule until the research is in** (#45): a car's waybill
  destination sends it to its block track; a car with no new waybill
  stays where it is.
- **Bad-order cars follow FA's labels and shop work** (Tom, 2026-12-26,
  #60), from MR 4-001 (1988,
  [fa-yard-operations.md](../reference/fa-yard-operations.md)):
  - A hard hit labels the car. **Blue** (*no cargar*): it may move but
    not be loaded. Empty, it goes to the repair track for light repair;
    loaded, it may run to its destination, and is repaired before it
    loads again.
  - **Red**, from a harder hit: the car must not move from where it
    stands. It is fixed there, then its label is swapped for a blue one.
  - **Shop work isn't done in the yard**: Junín was an inspection
    station, so a car needing it is billed away, to Alianza toward Retiro
    or Palmira toward Mendoza, on the next departure that way.
  - The same rules hold at Rufino, with its own repair track (Track 8).
    Whether Rufino was an inspection station isn't checked.
  - **As built (#273)**, each an implementation choice, retunable: a hit
    over 5 km/h (`DAMAGE_SPEED`) gives a blue label, over 10 km/h
    (`RED_LABEL_SPEED`) a red one, and a blue car hit that hard turns red.
    A red car's hand brake goes on at the hit and can't be let off, and
    the shunter won't hook up to a train holding it; uncoupling it is
    allowed. A red car in the player's own train holds that train: the
    loco can't pull or shove it off, and a notice says to shut off and
    uncouple it (#294; Tom, 2026-12-29, a design call). Asked to uncouple
    straight after shutting off, while the draft gear is still letting go,
    the shunter waits for the train to stand and then does his work; any
    uncoupling does, and opening the throttle calls him off (#410; Tom,
    2027-01-01, a design call; RITO art. 174 a 6: with the train stopped,
    the couplings are eased before uncoupling). His time starts once every
    vehicle of the train stands; the two he goes between moving faster than
    `SETTLING_SPEED` calls him off (implementation choice, retunable). If the car is
    moving when it's labelled and the loco is under power, its locked
    brake skids and brings the train to a stand within metres
    (`RED_SKID_SHARE`, retunable). A hit still shoves a red car, in a cut
    or in the player's train with the power off, and the loco may shove
    an uncoupled red cut along (#302; Tom, 2026-12-29).
    It's fixed where it stands two hours later (`RED_FIX_TIME`).
    Off-screen crews leave a track holding a red car alone, and on a
    job's sheet a red car counts as where it belongs. A blue car on the
    repair track is repaired at the next shift change; a loaded one runs
    on: off the map it's repaired at its destination, and at home it goes
    to the repair track once unloaded. It's never set out for loading.
    Rufino follows Junín's rules.
  - **Shop work as built (#274)**, each an implementation choice,
    retunable unless marked: a car that had a red label needs more than
    light repair. Once it's fixed where it stands, it keeps its blue label
    and is marked for repair away: at Palmira's repair sidings for a car
    whose waybill was toward Mendoza (at Rufino, San Rafael's line too),
    otherwise at Alianza's wagon shop. Empty, it's billed there and leaves
    on the next departure that way. Loaded, it goes to its destination
    first, *para talleres una vez vacío* (RITO art. 417, MR 4-001 art. 8,
    Confirmed): off the map it's repaired there, and at home it's billed
    away once unloaded. It comes back repaired after its nearby station's
    trip and a week there (`SHOP_TIME`). A blue label from a lighter hit
    stays light repair in the yard. Alianza stands in Junín's Retiro block
    order between Membrillar and Retiro. Off-screen crews put a car for
    another block at the buffer end of a block-ordered track, behind the
    block's own cars.

## Open

- How the game decides, from real FA practice: #45 (classification and
  sorting research). The *Manual de Formación y Afectación de los Trenes*
  and Junín's own track roles are still not found.
