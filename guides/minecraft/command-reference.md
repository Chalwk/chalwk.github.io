---
title: "Minecraft Command Reference"
description: >
  A practical reference for Minecraft Java Edition commands, FastAsyncWorldEdit,
  terrain deformation, brushes, block patterns, masks, schematic management,
  world generation, building techniques, and server administration.
created: 2026-07-22
updated: 2026-12-11 12:53
word_wrap: false
permalink: /guides/minecraft/command-reference/
---

## 1. Getting Started

### Command Prefixes

WorldEdit uses two command prefixes depending on the operation being performed.

| Prefix | Purpose                           | Example                 |
| ------ | --------------------------------- | ----------------------- |
| `/`    | Brush tools and brush settings    | `/brush sphere stone 5` |
| `//`   | Region selection and manipulation | `//set stone`           |

Minecraft commands and server plugin commands generally use a single slash.

**Important:** Brush commands bind a tool to the item currently held in your main hand. You then
right-click blocks with that item to apply the brush.

### Version Compatibility

This reference targets Minecraft Java Edition 26.1.2. For Paper servers, use a compatible FAWE
build. FAWE 2.16.3 includes support for Minecraft 26.1.2.

### Safe Editing Practices

Large WorldEdit operations can modify thousands or millions of blocks. Check your selection before
running destructive commands.

- Use `//size` to inspect the selection dimensions and block count.
- Use `//distr` to inspect the current block distribution.
- Use `//copy` to preserve a selection before modifying it.
- Use `//undo` to reverse a recent WorldEdit operation.
- Keep regular world backups. Undo history is not a substitute for backups.

%copy_button%`//size`

%copy_button%`//distr`

%copy_button%`//undo`

%copy_button%`//redo`

---

## 2. Region Selection

WorldEdit selections define the area affected by region commands.

### Selection Wand

Obtain the default WorldEdit selection wand.

- %copy_button%`//wand`

By default, the wooden axe selects two opposing corners.

| Action      | Result                          |
| ----------- | ------------------------------- |
| Left-click  | Set the first position (pos1).  |
| Right-click | Set the second position (pos2). |

### Set Selection Positions

Set selection positions using your current block position.

- %copy_button%`//pos1`
- %copy_button%`//pos2`

Set positions using the block you are looking at.

- %copy_button%`//hpos1`
- %copy_button%`//hpos2`

### Chunk Selection

Select the entire chunk containing your current position.

- %copy_button%`//chunk`

### Expand and Contract Selections

Expand a selection vertically to include the full build height.

- %copy_button%`//expand vert`

Expand a selection in the direction you are facing.

- %copy_button%`//expand 10`

Expand north, east, south, and west simultaneously.

- %copy_button%`//outset -h 5`

Expand vertically in both directions.

- %copy_button%`//outset -v 5`

Contract a selection horizontally.

- %copy_button%`//inset -h 2`

Contract a selection vertically.

- %copy_button%`//inset -v 2`

Shift an entire selection without resizing it.

- %copy_button%`//shift 5 north`
- %copy_button%`//shift 10 up`

Contract a selection from a particular direction.

- %copy_button%`//contract 5 down`

Trim a selection to the smallest area containing non-air blocks.

- %copy_button%`//trim`

### Selection Information

- %copy_button%`//size`

Display the selection's dimensions and volume.

- %copy_button%`//count stone`

Count the number of stone blocks in the selection.

- %copy_button%`//distr`

Display a breakdown of block types and their quantities.

---

## 3. Block Patterns and Masks

Patterns determine which blocks WorldEdit places. Masks determine which existing blocks are allowed
to be modified.

Understanding the difference makes brushes, terrain painting, and block replacement considerably
more flexible.

### Random Block Patterns

Combine multiple block types using comma-separated block names.

- %copy_button%`//set stone,diorite,andesite,granite`

Assign relative weights using percentages.

- %copy_button%`//set 70%stone,20%andesite,10%granite`

Percentages represent relative weights rather than fixed probabilities. Their values do not need to
add up to 100.

For example, `50%stone,10%gravel` produces a 5:1 weighting, meaning stone is approximately five
times as likely to be selected.

### Block States

Specify block properties using square brackets.

- %copy_button%`//set oak_stairs[facing=east,half=top]`
- %copy_button%`//set spruce_stairs[facing=north,waterlogged=true]`
- %copy_button%`//set oak_slab[type=double]`

Block properties can control orientation, placement, waterlogging, open states, and other supported
block-specific values.

### Preserve Existing Block States

The `^` pattern operator changes a block's type or specified properties without unnecessarily
resetting its other properties.

For example, replace brick stairs with spruce stairs while preserving their original orientation and
other compatible properties.

- %copy_button%`//replace brick_stairs ^spruce_stairs`

Replace all stair types with spruce stairs while preserving compatible properties.

- %copy_button%`//replace ##stairs ^spruce_stairs`

Convert slabs into double slabs without replacing their block types.

- %copy_button%`//replace ##slabs ^[type=double]`

Remove waterlogging from compatible blocks.

- %copy_button%`//set ^[waterlogged=false]`

### Block Tags

Minecraft block tags allow groups of related blocks to be targeted without individually specifying
every block.

Useful examples:

| Tag         | Description        |
| ----------- | ------------------ |
| `##stairs`  | All stair blocks.  |
| `##slabs`   | All slab blocks.   |
| `##planks`  | All plank blocks.  |
| `##logs`    | All log blocks.    |
| `##leaves`  | All leaf blocks.   |
| `##wool`    | All wool blocks.   |
| `##carpets` | All carpet blocks. |

Example: Replace every plank type with dark oak planks.

- %copy_button%`//replace ##planks dark_oak_planks`

### Global Masks

Apply a mask to all applicable WorldEdit operations.

- %copy_button%`//gmask stone`

Restrict edits to existing stone blocks.

Use `//gmask` without an argument to clear the global mask.

- %copy_button%`//gmask`

### Brush Masks

Apply a mask to the currently selected brush.

- %copy_button%`/mask grass_block,dirt,coarse_dirt`

Remove the current brush mask.

- %copy_button%`/mask`

Unlike a global mask, a brush mask affects only the brush to which it is applied.

### Useful Mask Expressions

| Mask        | Description                                  |
| ----------- | -------------------------------------------- |
| `#existing` | Matches non-air blocks.                      |
| `#solid`    | Matches solid blocks.                        |
| `#fullcube` | Matches full-cube blocks.                    |
| `#surface`  | Matches blocks exposed to at least one face. |
| `#air`      | Matches air blocks.                          |
| `##stairs`  | Matches blocks in the stairs tag.            |
| `!stone`    | Matches everything except stone.             |
| `>stone`    | Matches blocks above stone.                  |
| `<stone`    | Matches blocks below stone.                  |
| `~spawner`  | Matches blocks adjacent to spawners.         |

Example: Replace only surface-exposed stone with dirt.

- %copy_button%`//replace "stone <air" dirt`

Example: Replace every non-air block except stone and dirt with cobblestone.

- %copy_button%`//replace "!stone,dirt" cobblestone`

Masks can also be combined. Separate individual masks with spaces when you want all conditions to be
satisfied.

---

## 4. Basic Region Manipulation

These commands modify an existing selection.

### Set Blocks

Replace the entire selection with a single block.

- %copy_button%`//set stone`
- %copy_button%`//set air`
- %copy_button%`//set grass_block`
- %copy_button%`//set 50%stone,50%andesite`

### Replace Blocks

Replace only specified block types within the selection.

- %copy_button%`//replace stone cobblestone`
- %copy_button%`//replace dirt grass_block`
- %copy_button%`//replace gravel coarse_dirt`
- %copy_button%`//replace water air`

Replace several block types with a weighted pattern.

- %copy_button%`//replace stone,andesite,diorite 70%stone,20%andesite,10%granite`

### Overlay Blocks

Place a block on top of existing blocks in the selection.

- %copy_button%`//overlay grass_block`
- %copy_button%`//overlay moss_block`
- %copy_button%`//overlay snow`

Useful for grass surfaces, moss-covered ruins, and decorative terrain.

### Naturalise Terrain

Apply a natural terrain layer consisting of dirt over underlying rock.

- %copy_button%`//naturalize`

### Build Walls and Outlines

Build the four vertical walls of a selection.

- %copy_button%`//walls stone_bricks`

Build the complete exterior surfaces, including the floor and ceiling.

- %copy_button%`//faces stone_bricks`

Build an outline around a selection.

- %copy_button%`//outline stone_bricks`

### Hollow Structures

Hollow out a selected structure while preserving an outer shell.

- %copy_button%`//hollow 2`

This leaves a two-block-thick shell. The interior is replaced with air.

### Smooth Terrain

Smooth the elevation within a selection.

- %copy_button%`//smooth 1`
- %copy_button%`//smooth 3`

Restrict smoothing to natural terrain blocks.

- %copy_button%`//smooth 3 grass_block,dirt,stone`

The first argument controls the number of smoothing iterations. Higher values produce progressively
stronger changes.

### Snow Smoothing

Smooth terrain while accounting for snow layers.

- %copy_button%`//snowsmooth 2`

Useful for cleaning up snowy hillsides and mountain surfaces.

---

## 5. Terrain Deformation

Terrain deformation is particularly useful when creating mountains, cliffs, valleys, rolling hills,
and irregular geological formations.

### Create Jagged Mountain Peaks

Select the terrain you want to deform and apply a mathematical expression.

- %copy_button%`//deform -c y += 2 * sin(x * 0.20) + 1.5 * sin(z * 0.17)`

The expression introduces intersecting sinusoidal variations to produce an irregular terrain
profile.

The `-c` flag uses the selection's centre as the coordinate origin.

Experiment with the amplitude and frequency values to control the appearance of the terrain. Always
test deformation on a copied selection first, as `//deform` remaps sampled block positions rather
than directly painting new heights.

### Create Rolling Hills

A gentler deformation produces smoother elevations.

- %copy_button%`//deform -c y += 2 * sin(x * 0.08) + 2 * cos(z * 0.08)`

### Create Irregular Ridge Patterns

Combine several wave functions to produce more complex terrain.

- %copy_button%`//deform -c y += 3 * sin(x * 0.15) + 2 * sin(z * 0.25) + sin((x + z) * 0.10)`

### Smooth Mountain Slopes

After deforming the terrain, smooth the selection to soften excessively sharp transitions.

- %copy_button%`//smooth 2 grass_block,dirt,stone`

### Restore Naturally Generated Terrain

Regenerate the selected area using the world's terrain generator.

- %copy_button%`//regen`

Regenerate using a specified seed.

- %copy_button%`//regen 123456789`

Regenerate biomes as well.

- %copy_button%`//regen -b`

Be careful when using regeneration. It replaces the selected terrain rather than simply smoothing
it.

### Terraforming Brushes

Brushes are useful for making smaller terrain adjustments without repeatedly creating new
selections.

Hold the brush item and right-click the terrain to apply it.

| Brush   | Purpose                                          |
| ------- | ------------------------------------------------ |
| Sphere  | Add, remove, or paint rounded terrain areas.     |
| Smooth  | Smooth irregular terrain.                        |
| Erode   | Erode terrain and create natural irregularities. |
| Dilate  | Expand terrain surfaces.                         |
| Gravity | Move unsupported blocks downward.                |
| Raise   | Raise terrain.                                   |
| Lower   | Lower terrain.                                   |
| Deform  | Apply mathematical terrain transformations.      |

#### Sphere Brush

Create or paint terrain using a spherical brush.

- %copy_button%`/brush sphere stone 6`
- %copy_button%`/brush sphere 70%stone,20%andesite,10%granite 8`

#### Smooth Brush

Smooth terrain using the specified radius and iteration count.

- %copy_button%`/brush smooth 4 2`
- %copy_button%`/brush smooth 6 4 grass_block,dirt,stone`

#### Erosion Brush

Apply natural erosion to the terrain.

- %copy_button%`/brush erode 4`

#### Dilate Brush

Expand terrain features.

- %copy_button%`/brush dilate 4`

#### Gravity Brush

Move blocks downwards within the brush area.

- %copy_button%`/brush gravity 5`

#### Raise and Lower Brushes

Raise terrain within a spherical area.

- %copy_button%`/brush raise sphere 5`

Lower terrain within a spherical area.

- %copy_button%`/brush lower sphere 5`

#### Deform Brush

Apply a mathematical deformation to a brush area.

- %copy_button%`/brush deform sphere 6 y += sin(x * 0.2) * 2`

#### Biome Brush

Paint biomes within a spherical area.

- %copy_button%`/brush biome sphere 8 minecraft:plains`
- %copy_button%`/brush biome sphere 12 minecraft:cherry_grove`
- %copy_button%`/brush biome sphere 10 minecraft:desert`

#### Forest Brush

Populate terrain with trees.

- %copy_button%`/brush forest sphere 12 20 oak`

#### Extinguish Brush

Remove fire within a specified radius.

- %copy_button%`/brush extinguish 5`

#### Unbind a Brush

Remove the currently bound brush from your held item.

- %copy_button%`/brush none`

---

## 6. Village and Settlement Paths

### Medieval Village Paths

Create naturally varied medieval paths using coarse dirt, rooted dirt, gravel, stone, and dirt
paths.

Bind the brush:

- %copy_button%`/brush sphere 45%coarse_dirt,25%rooted_dirt,15%gravel,10%stone,5%dirt_path 3`

Restrict it to suitable terrain blocks.

- %copy_button%`/mask grass_block,dirt,coarse_dirt,rooted_dirt,gravel`

The brush now replaces only the specified terrain blocks, reducing accidental edits to surrounding
structures.

### Island Paths and Terrain

Create a weathered stone mixture over a selected ground region.

- %copy_button%`//set 80%andesite,5%mossy_cobblestone,5%cobblestone,5%stone,5%gravel`

Create a rough natural soil mixture.

- %copy_button%`//set 80%coarse_dirt,20%rooted_dirt`

### General Walking Paths

For a more varied village or woodland path:

- %copy_button%`/brush sphere 50%coarse_dirt,20%rooted_dirt,10%gravel,10%dirt_path,10%stone 3`

Apply a terrain mask.

- %copy_button%`/mask grass_block,dirt,coarse_dirt,rooted_dirt,gravel`

Adjust the brush radius to control the path width. Smaller radii create narrower, more irregular
trails, while larger radii produce broader paths.

Remember to clear the brush mask when you finish.

- %copy_button%`/mask`

---

## 7. Ground Materials

### Dock Ground

Create a weathered stone surface with subtle block variation.

- %copy_button%`//set 90%andesite,5%cobblestone,5%mossy_cobblestone`

### Market Ground

Create a varied cobblestone surface suitable for medieval marketplaces and curved paths surrounding
moats.

- %copy_button%`//replace smooth_stone,cobblestone,mossy_cobblestone,stone_bricks,stone,cracked_stone_bricks 75%cobblestone,5%mossy_cobblestone,5%stone,5%cracked_stone_bricks,5%stone_bricks,5%smooth_stone`

### Ancient Stone Flooring

- %copy_button%`//set 40%stone_bricks,20%cracked_stone_bricks,15%mossy_stone_bricks,15%andesite,10%mossy_cobblestone`

### Desert Flooring

- %copy_button%`//set 65%sandstone,20%cut_sandstone,10%smooth_sandstone,5%sand`

### Mossy Ruins

- %copy_button%`//set 35%stone_bricks,25%mossy_stone_bricks,20%cracked_stone_bricks,10%mossy_cobblestone,10%stone`

---

## 8. Shape Generation

WorldEdit can generate geometric structures directly from your current position.

### Spheres

Generate a solid stone sphere.

- %copy_button%`//sphere stone 8`

Generate a hollow sphere.

- %copy_button%`//hsphere stone 8`

Generate a glass sphere.

- %copy_button%`//sphere glass 12`

### Cylinders

Generate a solid cylinder.

- %copy_button%`//cyl stone 6 12`

Generate a hollow cylinder.

- %copy_button%`//hcyl stone 6 12`

Generate a wooden pillar.

- %copy_button%`//cyl spruce_log 3 15`

### Cones

Generate a sandstone cone.

- %copy_button%`//cone sandstone 8 12`

Generate a hollow cone.

- %copy_button%`//cone -h sandstone 8 12`

### Pyramids

Generate a solid pyramid.

- %copy_button%`//pyramid sandstone 10`

Generate a hollow pyramid.

- %copy_button%`//hpyramid sandstone 10`

### Shape Generation Flags

Some shape commands accept additional flags.

| Flag | Description                                                     |
| ---- | --------------------------------------------------------------- |
| `-h` | Generate a hollow shape.                                        |
| `-r` | Raise the bottom of supported shapes to the placement position. |

For example, generate a sphere whose bottom is raised to the placement position.

- %copy_button%`//sphere -r stone 8`

---

## 9. Copying, Moving, and Managing Structures

### Copy a Selection

Copy the selected region to your clipboard.

- %copy_button%`//copy`

Include entities when copying.

- %copy_button%`//copy -e`

Include biome information.

- %copy_button%`//copy -b`

### Cut a Selection

Copy the selected region and replace it with air.

- %copy_button%`//cut`

### Paste a Selection

Paste the clipboard contents at your current position.

- %copy_button%`//paste`

Paste without replacing existing blocks with air.

- %copy_button%`//paste -a`

Paste at the original copied location.

- %copy_button%`//paste -o`

Paste and select the resulting region.

- %copy_button%`//paste -s`

### Rotate and Flip

Rotate the clipboard by 90 degrees.

- %copy_button%`//rotate 90`

Rotate by 180 degrees.

- %copy_button%`//rotate 180`

Rotate by 270 degrees.

- %copy_button%`//rotate 270`

Flip the clipboard based on your current viewing direction.

- %copy_button%`//flip`

Flip across the specified direction.

- %copy_button%`//flip north`
- %copy_button%`//flip east`

### Stack Structures

Repeat the selected structure in the direction you are facing.

- %copy_button%`//stack 3`

Useful for walls, fences, towers, bridges, repetitive architecture, and modular buildings.

### Save a Schematic

Save your current clipboard as a schematic.

- %copy_button%`//schem save village_gate`

### Load a Schematic

Load a previously saved schematic into your clipboard.

- %copy_button%`//schem load village_gate`

WorldEdit uses the Sponge schematic format (`.schem`) for modern schematic files.

---

## 10. Block Replacement

### Replace Stairs While Preserving Direction

Replace brick stairs with spruce stairs without unnecessarily changing their existing orientation.

- %copy_button%`//replace brick_stairs ^spruce_stairs`

### Replace All Stair Types

Replace all stairs with stone brick stairs while retaining compatible block states.

- %copy_button%`//replace ##stairs ^stone_brick_stairs`

### Replace All Slabs

Replace all slab types with smooth stone slabs while preserving their compatible properties.

- %copy_button%`//replace ##slabs ^smooth_stone_slab`

### Convert Blocks to a Random Stone Mixture

- %copy_button%`//replace stone 60%stone,20%andesite,10%granite,10%diorite`

### Replace Waterlogged Blocks

Remove waterlogging from compatible blocks.

- %copy_button%`//replace ^[waterlogged=true] ^[waterlogged=false]`

### Replace Every Non-Air Block

- %copy_button%`//replace #existing air`

---

## 11. Entity Management

### Remove Nearby Armor Stands

Kill all armor stands within a 10-block radius, including invisible armor stands.

- %copy_button%`/kill @e[type=minecraft:armor_stand,distance=..10]`

### Remove Nearby Zombies

- %copy_button%`/kill @e[type=minecraft:zombie,distance=..32]`

### Remove Nearby Item Entities

- %copy_button%`/kill @e[type=minecraft:item,distance=..20]`

### Summon an Armor Stand

- %copy_button%`/summon minecraft:armor_stand ~ ~ ~`

### WorldEdit Butcher Brush

Kill nearby hostile mobs using a WorldEdit brush.

- %copy_button%`/brush butcher 10`

The butcher brush supports additional flags for targeting pets, animals, NPCs, golems, named mobs,
and armor stands. Use these flags carefully because they can affect entities you may want to keep.

---

## 12. Minecraft Vanilla Commands

These commands are provided by Minecraft itself rather than WorldEdit.

### Time and Weather

Set the world time to day.

- %copy_button%`/time set minecraft:day`

Set the world time to noon.

- %copy_button%`/time set minecraft:noon`

Set the world time to night.

- %copy_button%`/time set minecraft:night`

Clear the weather.

- %copy_button%`/weather clear`

Start rain.

- %copy_button%`/weather rain`

Start a thunderstorm.

- %copy_button%`/weather thunder`

### Game Rules

Java Edition 26.1 uses updated game rule identifiers.

Disable the natural passage of time.

- %copy_button%`/gamerule advance_time false`

Allow the natural passage of time again.

- %copy_button%`/gamerule advance_time true`

Disable natural weather changes.

- %copy_button%`/gamerule advance_weather false`

Allow natural weather changes.

- %copy_button%`/gamerule advance_weather true`

Keep inventory after death.

- %copy_button%`/gamerule keep_inventory true`

Prevent mobs from modifying blocks.

- %copy_button%`/gamerule mob_griefing false`

Set the random tick speed to its default value.

- %copy_button%`/gamerule random_tick_speed 3`

### Fill and Set Blocks

Set the block directly beneath your feet to stone.

- %copy_button%`/setblock ~ ~-1 ~ minecraft:stone`

Create a stone floor around your current position.

- %copy_button%`/fill ~-5 ~-1 ~-5 ~5 ~-1 ~5 minecraft:stone`

Create a hollow glass structure.

- %copy_button%`/fill ~-5 ~ ~-5 ~5 ~4 ~5 minecraft:glass hollow`

Remove water from a specified region.

- %copy_button%`/fill ~-5 ~ ~-5 ~5 ~5 ~5 minecraft:air replace minecraft:water`

Other useful fill modes include:

| Mode      | Description                                          |
| --------- | ---------------------------------------------------- |
| `replace` | Replace blocks in the specified region.              |
| `destroy` | Replace blocks and drop their contents.              |
| `keep`    | Place blocks only into air.                          |
| `outline` | Replace only the outer boundary.                     |
| `hollow`  | Create an outer shell and clear the interior.        |
| `strict`  | Place blocks without normal block and shape updates. |

### Clone Structures

Clone a region to another location, including air blocks.

- %copy_button%`/clone ~-4 ~ ~-4 ~4 ~4 ~4 ~10 ~ ~10`

Clone only non-air blocks.

- %copy_button%`/clone ~-4 ~ ~-4 ~4 ~4 ~4 ~10 ~ ~10 masked`

The `masked` mode leaves existing destination blocks untouched where the source contains air.

### Teleportation

Teleport yourself 10 blocks upwards.

- %copy_button%`/tp @s ~ ~10 ~`

Teleport to another player's location.

- %copy_button%`/tp @s PlayerName`

### Game Mode

Switch to creative mode.

- %copy_button%`/gamemode creative`

Switch to survival mode.

- %copy_button%`/gamemode survival`

### Locate Structures

Find the nearest village.

- %copy_button%`/locate structure minecraft:village_plains`

---

## 13. World Generation

### Create a Flat World with Multiverse Core

Create a basic flat world.

- %copy_button%`/mv create build_world normal --world-type flat`

Create a flat world with a 22-block layer of stone.

- %copy_button%`/mv create stone_world normal --world-type flat --generator-settings {"layers":[{"block":"stone","height":22}],"biome":"plains"}`

The `normal` environment is required for a normal-dimension flat world.

### Create a Custom Flat World

Create a simple grass-and-dirt flat world.

- %copy_button%`/mv create grass_world normal --world-type flat --generator-settings {"layers":[{"block":"bedrock","height":1},{"block":"dirt","height":3},{"block":"grass_block","height":1}],"biome":"plains"}`

Generator settings are JSON and apply to flat world generation.

---

## 14. Useful Building Workflows

This section combines several commands into practical building techniques.

### Create a Natural-Looking Cliff

1. Select the terrain using `//wand`.
2. Create the initial stone formation.

   %copy_button%`//set stone`

3. Introduce irregularity with a deformation expression.

   %copy_button%`//deform -c y += 2 * sin(x * 0.2) + sin(z * 0.17)`

4. Smooth the resulting terrain.

   %copy_button%`//smooth 2`

5. Add natural surface materials.

   %copy_button%`//replace stone 75%stone,15%andesite,10%tuff`

6. Use a sphere brush to add surrounding vegetation and terrain details.

### Create an Ancient Stone Road

1. Select the ground region.
2. Apply a weighted stone pattern.

   %copy_button%`//set 50%stone_bricks,20%cracked_stone_bricks,15%cobblestone,10%mossy_cobblestone,5%andesite`

3. Add subtle mossy variation.

   %copy_button%`//replace stone_bricks,cracked_stone_bricks 70%stone_bricks,20%mossy_stone_bricks,10%cracked_stone_bricks`

4. Add surrounding grass, gravel, and vegetation with a masked sphere brush.

### Create a Medieval Castle Wall

1. Select the wall dimensions.
2. Build the main structure.

   %copy_button%`//set stone_bricks`

3. Hollow the structure if necessary.

   %copy_button%`//hollow 2`

4. Add decorative stone variation.

   %copy_button%`//replace stone_bricks 70%stone_bricks,15%cracked_stone_bricks,10%mossy_stone_bricks,5%mossy_cobblestone`

5. Add crenellations, towers, and battlements using cylinder and block brushes.

### Duplicate a Building Module

1. Select the completed structure.
2. Copy it.

   %copy_button%`//copy`

3. Rotate it if necessary.

   %copy_button%`//rotate 90`

4. Paste it at the destination.

   %copy_button%`//paste`

5. Repeat the structure in a direction.

   %copy_button%`//stack 3`

---

## 15. Command Quick Reference

| Category   | Command                 | Description                         |
| ---------- | ----------------------- | ----------------------------------- |
| Selection  | `//wand`                | Obtain the selection wand.          |
| Selection  | `//pos1`                | Set the first selection position.   |
| Selection  | `//pos2`                | Set the second selection position.  |
| Selection  | `//expand vert`         | Expand selection vertically.        |
| Selection  | `//outset 5`            | Expand selection in all directions. |
| Selection  | `//size`                | Show selection dimensions.          |
| Analysis   | `//count stone`         | Count matching blocks.              |
| Analysis   | `//distr`               | Show block distribution.            |
| Region     | `//set stone`           | Set the entire selection.           |
| Region     | `//replace stone dirt`  | Replace matching blocks.            |
| Region     | `//overlay grass_block` | Apply a surface overlay.            |
| Region     | `//naturalize`          | Naturalise terrain.                 |
| Region     | `//smooth 2`            | Smooth terrain.                     |
| Region     | `//hollow 2`            | Hollow a structure.                 |
| Region     | `//walls stone`         | Build selection walls.              |
| Region     | `//faces stone`         | Build selection faces.              |
| Terrain    | `//deform -c ...`       | Deform selected terrain.            |
| Clipboard  | `//copy`                | Copy a selection.                   |
| Clipboard  | `//cut`                 | Cut a selection.                    |
| Clipboard  | `//paste -a`            | Paste without air.                  |
| Clipboard  | `//rotate 90`           | Rotate clipboard.                   |
| Clipboard  | `//flip`                | Flip clipboard.                     |
| Clipboard  | `//schem save name`     | Save a schematic.                   |
| Clipboard  | `//schem load name`     | Load a schematic.                   |
| Generation | `//sphere stone 8`      | Generate a sphere.                  |
| Generation | `//cyl stone 5 10`      | Generate a cylinder.                |
| Generation | `//pyramid stone 8`     | Generate a pyramid.                 |
| Brushes    | `/brush sphere stone 5` | Bind a sphere brush.                |
| Brushes    | `/brush smooth 4 2`     | Bind a smooth brush.                |
| Brushes    | `/brush erode 4`        | Bind an erosion brush.              |
| Brushes    | `/brush dilate 4`       | Bind a dilation brush.              |
| Brushes    | `/brush gravity 5`      | Bind a gravity brush.               |
| Masks      | `/mask stone`           | Set a brush mask.                   |
| Masks      | `//gmask stone`         | Set a global mask.                  |
| History    | `//undo`                | Undo an operation.                  |
| History    | `//redo`                | Redo an operation.                  |

---

## 16. Documentation and References

For additional syntax, configuration options, and command details, consult the official
documentation.

- [WorldEdit Documentation](https://worldedit.enginehub.org/en/latest/)
- [WorldEdit Commands](https://worldedit.enginehub.org/en/latest/commands/)
- [WorldEdit Brushes](https://worldedit.enginehub.org/en/latest/usage/tools/brushes/)
- [WorldEdit Masks](https://worldedit.enginehub.org/en/latest/usage/general/masks/)
- [WorldEdit Patterns](https://worldedit.enginehub.org/en/latest/usage/general/patterns/)
- [WorldEdit Clipboard and Schematics](https://worldedit.enginehub.org/en/latest/usage/clipboard/)
- [FastAsyncWorldEdit Releases](https://github.com/IntellectualSites/FastAsyncWorldEdit/releases)
- [Multiverse-Core Command Reference](https://mvplugins.org/core/fundamentals/commands-usage/)
- [Multiverse Custom World Generation](https://mvplugins.org/core/how-to/customise-world-creation/)
- [Minecraft Java Edition](https://www.minecraft.net/en-us/)

**Compatibility note:** Some commands and features may depend on installed plugin versions, server
software, permissions, or configuration. Check the installed command help when a command is
unavailable.
