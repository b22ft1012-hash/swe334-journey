# Миний интернэт програмчлалын аялал + Кофе хандив

SWE334 семинарын ажил: HTML/CSS/JS, нэмэлт оноонд Supabase.

## Файлууд
- `index.html`: 5 хэсэг + Showreel, төслийн modal
- `style.css`: харанхуй загвар, mobile-first, 768px+ дээр 2+ багана
- `script.js`: картууд `forEach`-оор массиваас, шүүлтүүр, showreel, кофе хандив (Supabase + localStorage)
- `viewer.js`: Three.js 3D аяга ("3D-ээр харах" дарахад л ачаалагдана)
- `hero-poster.svg`, `avatar.svg`, `favicon.svg`: зургууд
- `DESIGN.md`: дизайны дүрэм

## Байршуулах (GitHub → Vercel)
```bash
git init
git add .
git commit -m "seminar: journey + coffee"
git branch -M main
git remote add origin https://github.com/b22ft1012-hash/coffee-journey.git
git push -u origin main
```
Vercel → Add New Project → `coffee-journey` репо → Framework: **Other** → Deploy.

## Шалгах хуудас
- [ ] header/main/section/footer, h1 ганцхан
- [ ] Утсанд 1 багана, 768px+ дээр 2+ багана
- [ ] Картууд массиваас `forEach`-оор үүсдэг
- [ ] Нэр, мессеж `textContent`-оор
- [ ] `JSON.stringify` / `JSON.parse`
- [ ] Зураг бүр alt-тай, input бүр label-тай
- [ ] Console-д улаан алдаагүй
- [ ] +0.5: Supabase `coffee_supporters` хүснэгт (RLS: select + insert)
