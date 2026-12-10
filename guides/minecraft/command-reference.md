---
title: "Minecraft Command Reference"
description: >
  A collection of useful Minecraft commands, WorldEdit brushes, terrain deformation
  techniques, and building references.
created: 2026-07-22
updated: 2026-11-29 16:10
word_wrap: false
permalink: /guides/minecraft/command-reference/
---

## 1. Terrain Deformation

### Create Jagged Mountain Peaks

- %copy_button%`//deform 20 y += 0.25 * sin(x * 8) + 0.15 * sin(z * 11)`

### Terraforming Brushes

- %copy_button%`//br sphere 12 4`
- %copy_button%`//br smooth 4`
- %copy_button%`//br blendball 4`
- %copy_button%`//br erode 4`

---

## 2. Entity Management

### Remove Nearby Armor Stands

Kill all armor stands, including invisible ones, within a 10-block radius.

- %copy_button%`/minecraft:kill @e[type=armor_stand,distance=..10]`

---

## 3. Village and Settlement Paths

### Medieval Village Paths

Mask coarse dirt or another suitable material before applying the brush.

- %copy_button%`//br sphere 25%cobblestone,25%stone,25%gravel,15%coarse_dirt 0.5`
- %copy_button%`//mask 2`

### Island Paths and Terrain

- %copy_button%`//set 80%andesite,5%mossy_cobblestone,5%cobblestone,5%stone,5%gravel`
- %copy_button%`//set 80%coarse_dirt,20%rooted_dirt`

### General Paths

- %copy_button%`//br sphere 50%coarse_dirt,20%rooted_dirt,10%gravel,10%dirt_path,10%stone`
- %copy_button%`//br mask coarse_dirt,rooted_dirt`
- %copy_button%`//br sphere 70%2,10%gravel,10%dirt_path,10%stone`
- %copy_button%`//br mask 2`

---

## 4. World Generation

### Create a Flat World with Multiverse Core

- %copy_button%`/mv create spawn normal --world-type flat --generator-settings {"layers":[{"block":"stone","height":22}],"biome":"plains","structures":{}}`

---

## 5. Ground Materials

### Dock Ground

- %copy_button%`//fill 90%andesite,5%cobblestone,5%mossy_cobblestone 100`

### Market Ground

Meant for curved paths and ground surrounding a moat.

- %copy_button%`//replace smooth_stone,cobblestone,mossy_cobblestone,stone_bricks,stone,cracked_stone_bricks`
- %copy_button%`//set 75%cobblestone,5%mossy_cobblestone,5%stone,5%cracked_stone_bricks,5%stone_bricks,5%smooth_stone`

---

## 6. Block Replacement

### Replace Stairs While Preserving Direction

Replace brick stairs with spruce stairs while retaining their original facing direction.

- %copy_button%`//replace brick_stairs ^spruce_stairs`