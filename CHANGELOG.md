# Changelog

Data releases of the HexBattle Online data API (`dataset_version` in `/v1/index.json`). Dates are Europe/Warsaw dates.

## 0.9.6 – 2026-12-20

- Cechy czterech Sztabów (premia do strzału Molocha, do ciosu Hegemonii, do Inicjatywy Borgo, dodatkowa Inicjatywa Posterunku) działają na „sojusznicze” jednostki zamiast „własnych” – w grze drużynowej także na jednostki sojusznika (Kodeks Neuroshimy Hex 6.5.1.2.1)

## 0.9.5 – 2026-12-16

- Gladiator badges position fix

## 0.9.4 – 2026-12-15

- Fixing armies skins badges positions

## 0.9.3 – 2026-12-15

- Fixing Mutant badge position

## 0.9.2 – 2026-12-15

- Fix positions of Initiatives

## 0.9.1 – 2026-12-07

- Posterunek, skórka „Retro”: nowy obraz Skopera (nowy symbol na środku: bateria ze strzałką i dwiema błyskawicami) i w tej skórce nowy obraz mechaniki Przekierowanie Modułu (ten sam symbol)

## 0.9.0 – 2026-12-06

- Zamiana ataku opisuje kierunek zamiany: parametr `both_ways` ma etykiety, a opis – „z ciosu na strzał lub odwrotnie” dla zamiany w obie strony (Kwatermistrz Hegemonii), „na atak innego typu” dla zamiany w jedną stronę
- Nazwane warianty mechanik (`variants`: wartości parametrów + własna nazwa) – lista pokazująca jedną mechanikę użytą z różnymi wartościami osobno nazywa każdy wariant: „Nadanie Mobilności” (Nadanie cechy z `ability: mobility`), „Zamiana Ciosu i Strzału” (Zamiana ataku w obie strony) (`@hexbattle/schema` 2.1.0)

## 0.8.1 – 2026-12-05

- Moloch ma jaśniejszy kolor główny: `display.colors.primary` `#8D2418` → `#C4210A` (wskaźnik armii w aplikacji gry czytelny na ciemnym tle)

## 0.8.0 – 2026-12-01

- Skórki planszy (tła stołu) nie są już danymi API: usunięte `board_skins/` (lista, rekord „Zniszczone miasto (2013)” i jego obrazy), trasa `/v1/query/board_skins` i ich schematy; `index.json` nie ma już `files.board_skins`. Skórki planszy są teraz zawartością aplikacji gry. API zostawia układ planszy (`boards.json`) (`@hexbattle/schema` 2.0.0)

## 0.7.0 – 2026-11-30

- Kolejność wydania armii (`release`: `order` – numer wydania Portal Games, `place` – miejsce przy tym samym numerze): cztery armie bazowe mają `order` 0 i miejsca Moloch 1, Posterunek 2, Hegemonia 3, Borgo 4; także w `index.json` (`@hexbattle/schema` 1.1.0)

## 0.6.0 – 2026-11-28

- Skórki „Retro” mają własne znaczniki: Rana i Sieć (`front`) oraz krążek Inicjatywy (`blank`) dla wszystkich czterech armii – nowe pole skórki `markers` (`@hexbattle/schema` 1.0.0)
- Obrazy Modułu: `module_link` (Połączenie modułu) ma obraz, nowa mechanika `module_core` (Rdzeń modułu) z obrazem rdzenia – Moduł rysuje się z rdzenia i połączeń na jego krawędziach
- Ostrzejsze obrazy mechanik: Cios, Strzał, Sieć, Pancerz, Wytrzymałość, Mobilność, Wybuch; ostrzejszy krążek Inicjatywy
- `@hexbattle/schema` 1.0.0 zawiera też limit długości zapytań z 0.9.1 (najwyżej 30 wartości na listę, każda do 64 znaków)

## 0.5.0 – 2026-11-22

- Skórki armii „Retro” (Neuroshima Hex 2.0) dla wszystkich czterech armii – wszystkie żetony i własny rewers, z obrotem (`turn`) i miejscami odznak (`badges`) tam, gdzie grafika różni się od danych
- Skórka może mieć własne znaczniki Sztabu (`hp_markers`), własne obrazy mechanik (`mechanic_images` – zamiast domyślnych, tylko dla swojej armii) i własny Sztab (`own_hq` – bez osobnej skórki Sztabu); Retro ma wszystkie trzy (`@hexbattle/schema` 0.8.0)
- Skórki mają kolejność wydania (`order`) i w tej kolejności są na liście `skins/index.json`: Rok Molocha, Alternatywna, Klasyczna, Retro (`@hexbattle/schema` 0.9.0)

## 0.4.0 – 2026-11-22

- Skórki armii „Klasyczna” (Neuroshima Hex 3.0) dla wszystkich czterech armii – wszystkie żetony i własny rewers, z obrotem (`turn`) i miejscami odznak (`badges`) tam, gdzie grafika różni się od danych

## 0.3.0 – 2026-11-22

- Nowe domyślne obrazy żetonów wszystkich czterech armii bazowych (Wydanie 20-lecia, lepsze skany; `display.edition`); dane żetonów odczytane z nich na nowo: Borgo – Mutant, Siłacz, Zabójca, Super-Oficer; Hegemonia – Biegacz, Ganger, Bydlak, Strażnik, Uniwersalny Żołnierz, Sieciarz, Super-Sieciarz; Posterunek – Biegacz, Siłacz, Pancerz Wspomagany, CKM, Komandos, Likwidator
- Skórki armii „Rok Molocha” (Edycja Roku Molocha – dotychczasowe obrazy wszystkich żetonów i rewers) dla Borgo, Hegemonii i Posterunku, z własnym obrotem (`turn`) i miejscami odznak (`badges`) tam, gdzie grafika różni się od danych
- Skórki Sztabu „Alternatywna” (Sezon 2013) dla Borgo, Hegemonii i Posterunku – sama grafika, na rewersie domyślny Sztab
- Moloch: lepsze skany domyślnych obrazów (ta sama grafika, dane bez zmian), rewers jak w Roku Molocha
- Instrukcje armii (PDF) w `display.manual`: `https://hexbattle.online/instrukcje/<armia>.pdf`

## 0.2.0 – 2026-11-22

- Moloch: nowe domyślne obrazy żetonów (Wydanie 20-lecia, skórka „Domyślna”; `display.edition`); dane żetonów odczytane z nich na nowo – Szerszeń i Wartownik obrócone (Inicjatywa prosto), miejsca odznak u Działka Gaussa, Hybrydy, Juggernauta, Opancerzonego Łowcy, Opancerzonego Wartownika i Szturmowca
- Pierwsza skórka armii: `moloch.rok_molocha` („Rok Molocha”, Edycja Roku Molocha) – dotychczasowe obrazy wszystkich 23 żetonów i rewers, z własnym obrotem (`turn`) i miejscami odznak (`badges`) tam, gdzie grafika różni się od danych
- Pierwsza skórka Sztabu: `moloch.alternatywna` („Alternatywna”, Sezon 2013) – sama grafika (`front_art_only`), na rewersie domyślny Sztab
- Skórki i armie mają pole `edition` – wydanie gry, z którego pochodzi grafika (`@hexbattle/schema` 0.7.0)

## 0.1.2 – 2026-11-21

- Obraz mechaniki Nadanie cechy: wariant z Mobilnością (Transport Hegemonii); obrazy 24 innych mechanik weszły z wersją 0.1.1

## 0.1.1 – 2026-11-21

- Aktualizacja nazw mechanik

## 0.1.0 – unreleased

First version of the API built on the Zod 4 schema.

- Armies: Moloch, Posterunek, Borgo, Hegemonia (35 tiles each, all verified).
- 27 mechanics, 4 marker types, 1 board skin (Zniszczone miasto (2013)), the standard board layout.
- Polish texts complete; English not yet.
- Images as WebP (tiles 512/256/128, board 4096/2048/1024), logos as SVG.
- JSON Schemas of every file in `/v1/schema/`.
- Mechanics may name the tile types that may carry them (`tile_categories`; e.g. attacks only on fighting tiles, Bitwa only on Natychmiastowe and Wszczepy); the build refuses a feature on another type (`E_MECH_TILE`); every mechanic has them (`@hexbattle/schema` 0.4.0).
- Mechanics may carry pictures of how they look on a tile (`images`: the image in the tile frame, `params` for a variant such as Obrażenia obszarowe with `template: bomb`, `mono` for plain black glyphs); 24 mechanics have them (`@hexbattle/schema` 0.5.0).
- `index.json` → `meta.schema_version`: the `@hexbattle/schema` version the release was built with; army `origin` may also be `mini_expansion` (minidodatek) (`@hexbattle/schema` 0.3.0).
- Badges may carry an exact drawn position `pos` (x, y from the tile centre in units of the hex's outer radius, on the unturned face) where the drawing matters; the game meaning stays the badge's slot (`@hexbattle/schema` 0.2.0).
- `pnpm images:fetch` downloads the published images for a copy built without the image masters.
- Query service: `/v1/query/tiles`, `armies`, `mechanics`, `markers`, `skins`, `board_skins` – every one by `id` and `name` (part or `exact`), plus their own filters (tiles: army, category, mechanic with strength and side, HP, Inicjatywa, copies, fields), paging.
