---
title: "JeriCraft"
description: >
  The story behind JeriCraft, a medieval-themed Minecraft SMP/RPG server. Explore its history, 2026
  relaunch, custom development, seasonal worlds, gameplay systems, and my vision for creating a
  sustainable, yet immersive medieval experience.
created: 2026-07-14
updated: 2026-12-10 15:52
word_wrap: false
permalink: /journals/gaming/jericraft/
---

## About JeriCraft

JeriCraft is a medieval-themed SMP/RPG Factions server running on Minecraft Java Edition. Its
architecture and overall aesthetic draw inspiration from the Late Middle Ages, particularly the
period between 1320 and 1400, with a strong Northern European influence. Scandinavian, Hanseatic,
and North German styles all contribute to its visual identity.

At its core, JeriCraft is about player choice and community. Every player has the opportunity to
shape their own story in a world where alliances are forged, kingdoms rise and fall, and fortunes
are made through trade, diplomacy, or cunning conquest.

The server features an RPG progression system with more than twenty specialised professions,
including Alchemist, Hunter, and Miner, through the Jobs plugin. Players can also develop combat and
crafting abilities through mcMMO. Factions and territory management provide opportunities to claim
land, construct fortresses, form alliances, and wage war.

The economy is largely player-driven, supported by NPC Merchants and various trading systems.
Players can establish Chest Shops, earn money through daily Job Quests, and purchase goods from
NPCs.

The world also features four distinct seasons that influence crop growth, mob behaviour, and
resource availability. Custom adaptive mobs provide an additional challenge, becoming progressively
more dangerous as players advance.

---

## History

I've been running JeriCraft on and off since 2013. Over the years, I've occasionally managed to
maintain a small but stable player base for extended periods. Eventually, however, I've tended to
step away from the project when the demands of maintaining it become difficult to balance with
everything else. Despite this recurring pattern, I always find myself returning to it.

One of the biggest reasons I keep coming back is the development side of things. As a software
developer, I genuinely enjoy creating custom Java plugins and building the systems that bring the
server to life. There's something particularly satisfying about developing a world from the ground
up and sharing it with other people.

The most recent shutdown happened in mid-2024, when I closed both the Minecraft server and its
community Discord server. At the time, JeriCraft was running Minecraft 1.21.4.

---

## The 2026 Relaunch

JeriCraft officially relaunched on July 14, 2026. The server now runs Minecraft 26.1.2, using
PaperMC as its server software.

To accompany the relaunch, I also rebuilt the project's online presence. I created a website using
Jekyll and GitHub Pages, registered the custom domain jericraft.net, and configured two addresses:

- jericraft.net: Main website (backup: <https://chalwk.github.io/JeriCraft>)
- play.jericraft.net: Minecraft server address

---

## Burnout, Plugin Compatibility, and Sustainability

### The Maintenance Problem

One of the biggest challenges I've faced over the years is keeping JeriCraft updated.

As Minecraft evolves, PaperMC and the plugins that depend on it must evolve too. Unfortunately,
plugin developers don't always release updates alongside new Minecraft versions. In some cases, it
can take several months, or even years, before everything is compatible with the latest stable
release.

The transition from 1.21.4 to 26.1.2 was particularly significant. Updating JeriCraft involved a
substantial amount of work, including updating plugins, resolving compatibility issues, and
reconfiguring existing systems.

This brings me back to a recurring challenge: sustainability.

Running a Minecraft server independently involves a considerable amount of responsibility.
Development, moderation, community management, content creation, and technical maintenance all
require time and attention. Ideally, I want an environment that remains enjoyable to develop and
operate without demanding constant maintenance.

Historically, achieving that balance has been difficult.

Instead of spending my time improving the gameplay experience, developing new features, or growing
the community, I can end up dealing with plugin compatibility issues, updating dependencies, and
fixing systems that have broken following Minecraft or PaperMC updates. It's a frustrating cycle.
The more time I spend maintaining the infrastructure, the less time I have to work on the parts of
JeriCraft that I actually enjoy.

I needed a different approach, one that would allow the server to remain enjoyable to develop and
operate over the long term.

### My Attachment to the Existing World

Another factor that has influenced previous relaunches is my attachment to the existing server
world.

The previous Minecraft 1.21.4 world contained hundreds of hours of work, including the spawn area,
official server builds, and various JeriCraft-specific structures. Historically, the spawn region
has always been part of the main world.

Because I've invested so much time and effort into these builds, I've often been reluctant to
abandon them. During previous relaunches, I've generally preferred to continue using the existing
world rather than start completely from scratch. On some occasions, I've used WorldEdit to create
schematics of important structures so they could be transferred into a new world if necessary.

Initially, I intended to take the same approach for the 2026 relaunch. I wasn't particularly
interested in starting with a completely fresh world. However, there was a significant technical
limitation: The existing world had a border measuring 10,000 by 10,000 blocks, and the entire area
within that boundary had already been explored under Minecraft 1.21.4. Consequently, upgrading the
server wouldn't naturally introduce newly generated 26.1.2 terrain within the existing world border.

I needed a solution that would preserve the work I'd already invested in the spawn area while still
allowing the survival world to benefit from fresh terrain generation...

---

## A New Approach for JeriCraft's Future

After considering the technical limitations and the importance of making the project more
sustainable, I decided to change how JeriCraft handles its worlds. Rather than treating the spawn
area and survival world as a single environment, I decided to separate them.

### A Dedicated Spawn World

The solution was to create a dedicated spawn world, completely separate from the main survival and
resource worlds.

Think of it like a television set. The audience only sees the carefully constructed scene, not the
studio equipment, cameras, or areas hidden behind the set walls. That's essentially how the new
JeriCraft spawn world works.

The visible environment consists of large, custom-built mountains that conceal everything beyond the
intended playable area. I've configured a world border through WorldGuard to prevent players from
flying or travelling beyond these boundaries. This also helps prevent unnecessary chunks outside the
playable area from being loaded, keeping the spawn world from growing excessively in file size.

The spawn itself is a large, handcrafted environment featuring a massive medieval castle surrounded
by custom-built mountains, rivers, and oceans. There are countless hidden Easter eggs and unique
structures to discover, including medieval villages and districts. The complete schematic contains
more than 300 million blocks!

Importantly, the spawn world is purely aesthetic. It isn't intended to function as a resource or
survival world. The surrounding landscape is essentially a carefully designed backdrop, with
mountains and other terrain features concealing the flat world beyond. Players will only ever
experience the environment I've intentionally created for them.

Separating spawn from the survival world solves several problems at once.

First, I no longer need to rebuild or transfer the spawn area whenever the survival world is reset
or upgraded. The existing environment can remain untouched across multiple seasons and Minecraft
versions.

Second, I don't have to worry about pasting the spawn into a newly generated survival world and then
spending additional time terraforming the surrounding terrain to make everything blend naturally.

Finally, because the spawn world will remain largely static, the risk of introducing problems
through future Minecraft upgrades should be significantly reduced.

This gives me a way to preserve hundreds of hours of building work without allowing that investment
to dictate how the rest of the server operates.

### Seasonal Resets and Build Transfers

Another change is that JeriCraft will operate as a seasonal server. The main survival and resource
worlds will be reset periodically, approximately every six months. The dedicated spawn world,
however, will remain intact and carry over between seasons.

Historically, whenever I've reset a world, I've offered players the option of having their builds
transferred into the new world using WorldEdit. I intend to continue offering this.

There are a few limitations to the transfer process:

- Player-built structures can be transferred using WorldEdit.
- Entities are not included.
- Items stored inside chests are not transferred.
- Player statistics are reset.

This approach gives players the opportunity to preserve their creations while still allowing the
server to start fresh with new terrain and resources.

### Version-Locking

I also intend to version-lock JeriCraft much more aggressively.

Everything is currently stable, so there's little reason to introduce unnecessary changes simply
because a newer Minecraft version becomes available.

My plan is to remain on the current version for the foreseeable future. I don't intend to update
unless there's a critical security patch or a genuinely significant new feature that the community
is actively asking for.

This should eliminate a considerable amount of unnecessary maintenance. Rather than constantly
chasing new Minecraft releases and waiting for other plugin developers to catch up, I can focus on
maintaining a stable environment and improving the actual gameplay experience.

### World Borders

All new worlds are freshly generated Minecraft 26.1.2 worlds.

The new world borders are:

| World               | Border dimensions |
| ------------------- | ----------------: |
| Main Survival World |   20,000 X 20,000 |
| The Nether          |     3,000 X 3,000 |
| The End             |     8,000 X 8,000 |
| Spawn World         |     1,700 X 1,700 |

I don't anticipate any of these worlds becoming large enough for storage space to become a serious
concern. Realistically, I'd probably reset a world long before its size became a problem.

---

## My Vision for JeriCraft

My vision for JeriCraft is quite ambitious, perhaps more ambitious than what I can realistically
accomplish without investing a considerable amount of time and effort.

I'd love to create a medieval-themed world filled with custom NPCs that offer dynamic quests,
stories, lore, and hidden secrets. Plugins such as Denizen, Citizens, and DeluxeMenus provide an
excellent toolkit for building this kind of RPG experience.

Rather than having NPCs function exclusively as shopkeepers or quest menus, I'd like them to feel
like actual inhabitants of the world, each with their own personalities, motivations, and problems.

### Example: The Weaponsmith

One idea involves the weaponsmith NPC at spawn.

Under normal circumstances, right-clicking the weaponsmith opens a DeluxeMenus GUI where players can
purchase and sell weapons. However, occasionally, interacting with him could trigger a different
response. Instead of opening his shop, he might ask the player to gather materials, such as iron or
copper ore, so he can continue producing weapons.

Each player's quest progress and state would be tracked independently.

For example, the weaponsmith might ask for 64 iron ore. Once the player has collected the required
materials, they could drop them at his feet. The NPC would pick up the items, and if the player
remained nearby, a dialogue sequence would begin.

The weaponsmith would thank the player for helping him and provide a reward, perhaps some money, a
new weapon, or another useful item.

The important part is that these interactions would feel like small, organic events rather than
generic quest objectives.

### Example: The Fisherman

Other NPCs could follow a similar approach.

Instead of simply standing around offering goods for sale, each character would have their own
personality, backstory, and ongoing problems for players to discover. As players interact with them
over time, they could gradually uncover more about the town, its history, and the people who live
there.

For example, the fisherman might eventually reveal that he's lonely and wishes he had someone to
share his life with. He could ask the player to visit the local tavern and encourage someone there
to meet him.

After playing matchmaker and bringing the two together, the fisherman might jokingly thank the
player for helping him find companionship before rewarding them with money, fishing supplies, or
another unique gift.

These are the kinds of little stories I'd love to introduce throughout JeriCraft.

They wouldn't necessarily need to be complicated or particularly rewarding from a gameplay
perspective. Their purpose would be to give the world personality and make its inhabitants feel like
more than interactive shop interfaces.

I want players to become familiar with the characters, recognise them when passing through town, and
occasionally wonder what they're up to.

Ultimately, these small interactions would help make JeriCraft feel like a living, breathing world.

---

## Early Results and First Impressions

The initial response to the 2026 relaunch has been relatively modest, which has given me an
opportunity to reflect on how new players experience JeriCraft.

One thing I've noticed is that players seem to decide within the first few seconds whether they want
to stay. It's difficult to know exactly what's driving that behaviour, particularly when so much
effort has gone into creating an interesting spawn environment.

When players first join, they're presented with carefully written signs explaining the server's main
features and gameplay systems, including mcMMO, Jobs, Factions, and other important information.
There's also a custom NPC directing players towards the Survival World portal.

Once they enter the portal, they arrive in the Survival World hub, where another set of signs
explains the basics of getting started.

I've tried to make those first 30 seconds as informative and straightforward as possible. Players
should understand what JeriCraft offers and have a clear idea of where to go next.

However, providing information and creating a compelling first impression aren't necessarily the
same thing.

Perhaps the introduction is too focused on explaining features rather than giving players an
immediate reason to become invested in the world. Maybe there are too many things to take in at
once, or perhaps the gameplay experience beyond spawn needs more opportunities for exploration and
discovery.

Whatever the reason, it's something I'll need to think about.

The real question isn't whether I've built an impressive spawn or included enough features. It's
whether the overall experience gives someone a reason to stay, explore, make connections, and
eventually call JeriCraft home.

---

## Plugins and Custom Development

JeriCraft combines a collection of established third-party plugins with several custom-developed
Java plugins.

Some of the major systems used by the server include:

- **World management:** Multiverse-Core and WorldGuard.
- **World editing:** FastAsyncWorldEdit.
- **RPG progression:** Jobs and mcMMO.
- **Factions:** FactionsUUID.
- **NPCs and interactions:** Citizens and Denizen.
- **Menus and presentation:** DeluxeMenus and DecentHolograms.
- **Economy:** Vault and ChestShop.
- **Seasonal gameplay:** RealisticSeasons.
- **Mob progression:** LevelledMobs.
- **Community integration:** DiscordSRV.

In addition to these, I've developed several custom plugins specifically for JeriCraft and other
Minecraft server projects. These cover various aspects of server administration, gameplay
management, player progression, and quality-of-life improvements. You can find more information
about my custom plugin development in the PaperMC Plugin Collection:

<https://chalwk.github.io/PaperMC-Plugin-Collection/>

---

## Looking Ahead

JeriCraft has always been a project I've been passionate about, but maintaining it has historically
been just as challenging as building it.

The 2026 relaunch represents an attempt to approach things differently. By separating the spawn
world from the survival worlds, introducing seasonal resets, preserving player builds, and avoiding
unnecessary Minecraft updates, I'm hoping to create something that is much easier to maintain over
the long term.

I'd rather spend my time developing interesting gameplay, writing custom plugins, creating NPCs, and
building a community than repeatedly fighting compatibility issues.

There is still plenty I'd like to accomplish, and I know some of my ideas will take considerable
time to implement. For now, though, I think the most important thing is finding a sustainable
balance between development, maintenance, and actually enjoying the project.

I want JeriCraft to be something I can continue developing and sharing with others for years to
come. I'd like this relaunch to be different.
