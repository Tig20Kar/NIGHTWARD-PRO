NIGHTWARD PRO V12 — WORLD EXPANSION & HERO PROGRESSION

V12 is built on the supplied V11 archive. It preserves the existing combat,
Boss evolution, V10 loot/inventory, elemental abilities, skill tree and local
progression systems.

NEW IN V12
- World Map: four selectable regions using the existing map themes: Ancient
  Sanctuary, Astral Sanctuary, Emerald Ruins and Infernal Forge. New regions
  unlock after boss defeats (0, 1, 3 and 5 total boss defeats).
- Hero Progression: persistent Hero XP and levels. Normal enemy kills grant
  1 Hero XP; each Boss defeat grants an additional 25 Hero XP. Every Hero
  level grants one permanent Skill Point.
- Hero Skills: Power (+3% damage per rank), Vitality (+5 starting HP per rank),
  and Agility (+2% movement speed per rank). Each skill is capped at rank 10.
- Challenge Modes: Standard, Nightmare (stronger enemies) and Boss Rush
  (additional Boss encounters about every 70 seconds, with a two-Boss cap).
- Armenian/English labels and a compact in-game Hero XP display.

CONTROLS
- Existing controls remain unchanged.
- Select regions and Challenge Mode from the main menu. Region selection
  updates the active map immediately without reloading the page. Locked regions
  remain unavailable until the required Boss defeats are recorded.
- Open Hero Progression from the main menu to spend Skill Points.

SAVE COMPATIBILITY
- V12 stores its own progression in nightward_v12_progression and its mode in
  nightward_v12_mode. The existing map selection key is reused. Existing V10
  inventory and prior save keys are not intentionally overwritten.
- Back up local browser saves before replacing an older game folder.

TESTING
- JavaScript syntax checks and ZIP integrity checks are performed for this build.
- A full browser/device gameplay session has not been performed. Please test
  world unlocking, map switching, Hero XP/skills, challenge difficulty and
  Boss Rush behavior before publishing.

LIMITATIONS
- This remains a local-first browser game. It does not add cloud accounts,
  online leaderboards, real payment processing or a real rewarded-ad SDK.


NIGHTWARD PRO V13 — DUNGEON EXPEDITION & ACHIEVEMENTS
===================================================
- Adds an optional Dungeon Expedition mode with five sequential rooms.
- Each room requires 12 enemy defeats before its Boss encounter; clearing a room restores a small amount of HP and grants run gold.
- Adds two specialist enemy variants: Berserker (periodic combat surge) and Necromancer (summons a weakened minion).
- Expands the existing V10 loot pool with four new relics: Rune Sunderer, Thorn Aegis, Echo Charm and Soulwell Core.
- Bosses gain an additional final mutation phase at 12% HP, including a radial projectile burst.
- Adds persistent achievements, lifetime kill/Boss counters, and achievement shard rewards.
- Adds a generated dungeon route display during Expedition runs.
- Saves V13 progression and mode separately from existing V10/V12 save keys.
- Existing V12 world selection, challenge modes, Hero XP, skills, inventory and prior systems remain in the release.

V13 VALIDATION
--------------
- JavaScript syntax checks and archive integrity checks were run.
- Full browser gameplay, balancing, and mobile-device testing have not yet been completed.

V14 ANIMATION UPDATE (art.js only)
- Heroes: jointed run cycle, rippling cloak, idle breathing and blinking, weapon
  swing on each bolt volley, casting pose on Nova/Lightning, hurt recoil.
- Enemies: 24-frame movement, attack poses, rise-from-ground spawn, shatter death
  with a rising soul, smooth turning.
- Visual only: damage, speed and timing are unchanged.

V15 MAIN MENU (menu.js, menu.css, menu_art/)
- Stone-arch hall with torches, hero portrait cards, button row, world cards.
- Phone (short) screens: world cards open from the "Worlds" button.
- menu_art/ pictures are cut from the supplied mockup; replace them with larger
  originals (same file names) for a sharper look.
- The compact "Select map" list is retained for compatibility and now
  follows the same Boss-unlock rules as the World Map.


NIGHTWARD PRO — STABILITY UPDATE (2026-12-28)
============================================
- Save migration now preserves valid world selections from both supported keys;
  first-time defaults are applied only when no valid selection exists. Existing
  save files without a selected world fall back to the original Sanctuary.
- World unlock cards refresh immediately after Boss defeats and remain consistent
  across the V12 panel, the visual menu, and the compact map selector.
- World selection is validated centrally and updates the running map without a
  page reload. Locked regions cannot be selected through the secondary selector.
- Adaptive canvas resolution now restores quality gradually after sustained
  performance headroom. Deferred storage writes also retain failed writes for a
  later retry and clear pending data correctly when localStorage.clear() is used.
- JavaScript syntax, archive integrity, and local browser smoke checks should be
  run on this build; a full range of device-specific gameplay remains manual.
