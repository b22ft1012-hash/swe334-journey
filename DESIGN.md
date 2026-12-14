# DESIGN.md: namjaa.swe334

Чиглэл: 3D artist / animator portfolio prompt-ийн загвар (харанхуй, render-ийг тодруулах, WebGL элемент), семинарын 5 хэсэгт тохируулсан.

## Өнгө
| Token | Утга | Үүрэг |
|---|---|---|
| `--bg` | #0a0a0a | Хуудасны дэвсгэр |
| `--bg-2` / `--panel` | #111 / #161616 | Ээлжит хэсэг, карт |
| `--line` | #262626 | Хүрээ, хуваагч |
| `--text` | #f2efe9 | Гарчиг, гол текст |
| `--text-2` | #b4afa8 | Үндсэн текст |
| `--text-3` | #8a857e | Тайлбар (4.9:1) |
| `--accent` | #ff9a3c | Цорын ганц өнгө: eyebrow, сонгогдсон кофе, CTA |

## Фонт
Space Grotesk (гарчиг, текст), JetBrains Mono (шошго, код, тоо). Hero нэр 48–128px, -0.045em.

## Бүтэц
- Hero: бүтэн дэлгэц, poster зураг (static) → "3D-ээр харах" дарахад л Three.js ачаална.
- Showreel modal: autoplay slideshow, prev/next/pause, төслийн жагсаалт, хаах товч.
- Work: ангиллын шүүлтүүр + grid, hover дээр код бичигдэх preview, дарахад project modal.
- Breakdown: төслийн мэдээлэл (он, хэрэгсэл, давхарга) + 3 pass + 4 алхам.

## 3D дүрэм
- Гуравдагч этгээдийн загвар ашиглаагүй: аягыг Lathe/Torus геометрээр кодоор үүсгэсэн.
- pixel ratio ≤ 1.5, shadow map 1024, дэлгэцнээс гарахад рендер зогсоно.
- WebGL шалгана, context loss үед poster руу буцна.
- prefers-reduced-motion үед автомат эргэлтгүй.
- Keyboard: сум (эргүүлэх), +/− (ойртуулах), R (reset). "Камер буцаах" товч бий.
- Хаахад geometry, material, renderer, listener бүгд dispose хийгдэнэ.
- Навигаци canvas-аас хамаарахгүй, scroll hijack байхгүй.
