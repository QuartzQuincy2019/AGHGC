# Image attribution

The character and Light Cone artwork in `img/` is derived from *Honkai: Star Rail* assets. All character and Light Cone artwork is © HoYoverse / miHoYo. This repository is an unofficial, non-commercial fan calculator and is not affiliated with HoYoverse.

Character icon filenames and metadata were discovered from the Fandom wiki:

- https://honkai-star-rail.fandom.com/wiki/Character
- Fandom character pages (for character IDs)

When the Fandom static image CDN returned a placeholder, the 74×74 icons in `img/p40/` were derived from:

- https://hsr-build.com/ (character portrait assets)
- https://gacha-data.com/ (fallback character icons)

The files are resized/center-cropped to 74×74 WebP for this project. See [tools/crawl_character_icons.py](../tools/crawl_character_icons.py) and [tools/crawl_lightcone_icons.py](../tools/crawl_lightcone_icons.py).

Light Cone icon filenames are exposed by the Light Cone page navigation, e.g. https://honkai-star-rail.fandom.com/wiki/Colors_for_Tomorrow. The 128×128 GachaData source path is `/assets/img/honkai-star-rail/ds/light-cones/<id>.webp`.

Light Cone names/data are from Fandom; Light Cone icons remain subject to the same attribution. The `uponth6` icon was supplied manually as a 74×74 WebP.
