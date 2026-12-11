# Ajda Dolenjska – spletna stran

Prenova strani [ajda-dolenjska.si](https://www.ajda-dolenjska.si/) v [Astro](https://astro.build/) (statična stran, brez strežnika, brez piškotkov za sledenje).

## Zagon

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # preveri tipe in zgradi v dist/
npm run preview    # ogled zgrajene strani
```

Potrebno: Node 20.3+ (testirano na 20.19; gradnja na GitHubu teče na Node 22). Astro 5 je izbran namenoma, ker Astro 6/7 zahtevata Node 22.12+. Ko boste na Node 22, je nadgradnja enovrstična (`npm i astro@latest`) in odpravi obvestilo o ranljivosti pri `npm audit` (obdelava AVIF slik, ki je ne uporabljamo).

## Objava (GitHub Pages)

Vsaka sprememba na veji `main` se samodejno objavi prek [.github/workflows/deploy.yml](.github/workflows/deploy.yml), poleg tega se stran zgradi vsak dan ponoči.

- Predogled: <https://akvarij.github.io/ajda-dolenjska/>. Ker je stran v podmapi, gredo notranje povezave v kodi skozi `url()` iz [src/lib/url.ts](src/lib/url.ts), npr. `href={url('/kmetije/')}`. V Markdown vsebinah povezave pišete kot doslej (`/kmetije/`), podmapo doda gradnja.
- Predogled ima oznako `noindex`, zato ga iskalniki ne prikažejo. Indeksira se samo gradnja za pravo domeno (`site.url`).
- Lokalni ogled, enak GitHubovemu: `SITE=https://akvarij.github.io BASE=/ajda-dolenjska/ npm run build`, nato `npm run preview` z istima spremenljivkama in <http://localhost:4321/ajda-dolenjska/>.
- Prehod na `www.ajda-dolenjska.si`: v GitHubu (Settings → Pages → Custom domain) vpišite domeno, pri ponudniku DNS pa nastavite CNAME `www` → `akvarij.github.io`. Delovni tok novo domeno prevzame sam; stran je takrat v korenu domene in se indeksira.

## Kako je zgrajena

| Kaj                                                                | Kje                                                      |
| ------------------------------------------------------------------ | -------------------------------------------------------- |
| Podatki o društvu (naslov, kontakt, obrazci, družbena omrežja)     | [src/config/site.ts](src/config/site.ts)                 |
| Navigacija in zemljevid strani (glava, noga, razdelki, drobtinice) | [src/data/nav.ts](src/data/nav.ts)                       |
| Vsebine (Markdown)                                                 | [src/content/](src/content/)                             |
| Oblika vsebin (obvezna polja ...)                                  | [src/content.config.ts](src/content.config.ts)           |
| Barve (iz oblikovalskega dokumenta, ena na vrsto vsebine), pisave Merriweather in Source Sans 3, najmanjša velikost pisave (`--fs-min`, 16 px) | [src/styles/global.css](src/styles/global.css) (`:root`), `toneFor` v [src/data/nav.ts](src/data/nav.ts) |
| Komponente (kartice, obrazci, koledar ...)                         | [src/components/](src/components/)                       |
| Fotografija v glavi strani (mirna, brez animacij; ena na razdelek) | [src/components/FieldBackdrop.astro](src/components/FieldBackdrop.astro), `headerPhotoFor` v [src/lib/photos.ts](src/lib/photos.ts) |
| Animacije ob drsenju, plavajoča glava, gumb »na vrh«               | [src/scripts/motion.ts](src/scripts/motion.ts)           |
| Strani                                                             | [src/pages/](src/pages/)                                 |

### Vsebine

| Mapa v `src/content/` | Kaj                                                | Kje se pokaže                                        |
| --------------------- | -------------------------------------------------- | ---------------------------------------------------- |
| `events/`             | dogodki, tečaji, delavnice, izleti, srečanja       | koledar, Dejavnosti, domača stran, `.ics` za koledar |
| `news/`               | novice (`kind: novica`) in članki (`kind: clanek`) | Aktualno; po enem letu samodejno v Arhiv             |
| `farms/`              | kmetije članice                                    | Kmetije, zemljevid, domača stran                     |
| `albums/`             | foto galerije                                      | Aktualno → Fotografije                               |
| `documents/`          | datoteke za prenos (PDF ...)                       | Gradiva, Arhiv. Datoteko dajte v `public/dokumenti/` |
| `pages/`              | besedilne strani (Biodinamika, O društvu ...)      | pot datoteke je naslov strani                        |

**Besedilne strani** dobijo obliko samodejno ob gradnji ([src/lib/rehype-prose.js](src/lib/rehype-prose.js)), Markdown ostane navaden:

- vsak `##` z besedilom je poglavje; strani s tremi ali več poglavji imajo na širokem zaslonu ob strani seznam »Na tej strani«;
- seznam samih povezav postane kartice s puščico;
- citat, ki se konča z odstavkom »– Ime«, dobi ime kot podpis.

Z `template: people` v glavi strani (Pomembne osebnosti) je vsak `##` ena oseba. Pod naslov po vrsti napišite: sliko (portret, sicer so začetnice), **krepko vrstico z vlogo** in seznam ključnih dejstev. Kar izpustite, se ne pokaže.

V meniju so le glavne strani razdelka; stran z `inMenu: false` v [src/data/nav.ts](src/data/nav.ts) je dosegljiva s kartic na strani razdelka in z zavihki pod naslovom vsake strani razdelka (kratek napis zavihka je `tabLabel`).

Nov dogodek je ena datoteka, npr. `src/content/events/moj-dogodek.md`:

```md
---
title: 'Delavnica kompostiranja'
type: delavnica # dogodek | izobrazevanje | delavnica | izlet | srecanje
date: 2027-04-10
time: '09:00'
endTime: '12:00'
location: Kmetija Zupan
address: Gorenja vas pri Šmarjeti 13, 8220 Šmarješke Toplice
summary: 'Kratek opis za seznam in iskanje.'
registration:
    required: true
    deadline: 2027-04-07
---

Podroben opis dogodka.
```

Stran dogodka samodejno dobi obrazec za prijavo (če je `required: true`), zemljevid, navigacijo in gumb »Dodaj v koledar«. Pretekli dogodki se označijo kot »že potekel« in namesto prijave ponudijo e-novice.

> **Pomembno:** stran je statična, zato se »prihajajoče/pretekle« in »arhiv po enem letu« preračunajo ob vsaki gradnji. Zato se stran na GitHubu zgradi tudi vsak dan ponoči (`schedule` v [.github/workflows/deploy.yml](.github/workflows/deploy.yml)) in ostane točna, čeprav nihče ne objavi nove vsebine.

## Urejanje brez tehničnega znanja (2–3 osebe)

V [public/admin/](public/admin/) je pripravljen **Decap CMS**: urejevalnik v brskalniku na naslovu `/admin/`, ki piše v iste Markdown datoteke (vsaka sprememba je zapis v Gitu). Obrazci so v slovenščini in ustrezajo shemam vsebin.

Uredniki vidijo Dogodke, Novice in članke, Fotogalerije ter Gradiva in dokumente. Besedilne strani in Kmetije so v urejevalniku skrite (`hide: true`) in se urejajo v kodi.

**Prijava urednikov: [DecapBridge](https://decapbridge.com/)** (brezplačno do 10 urednikov). Uredniki ne potrebujejo GitHub računa: dobijo vabilo po e-pošti in se prijavijo z Googlom ali z geslom.

1. Na decapbridge.com ustvarite račun in dodajte stran: GitHub, repozitorij `Akvarij/ajda-dolenjska`, način prijave **PKCE** (prijava z Googlom), naslov prijave `https://akvarij.github.io/ajda-dolenjska/admin/index.html`.
2. Na GitHubu ustvarite *fine-grained token* samo za ta repozitorij, z dovoljenjem *Contents: Read and write*. **Datum poteka si zapišite v koledar:** ko žeton poteče, urejanje neha delovati, dokler ga ne zamenjate v DecapBridge.
3. Blok `backend:`, ki ga ustvari DecapBridge, prilepite v [public/admin/config.yml](public/admin/config.yml) (`branch: main` ostane).
4. V zavihku *Manage collaborators* povabite urednike z njihovim Google e-naslovom.
5. Obvestila GitHub Actions o neuspeli gradnji morajo ostati vklopljena: če urednikova sprememba gradnjo pokvari, to izveste samo tako.

Vsaka shranitev je zapis v vejo `main`, po katerem se stran zgradi znova (približno 2 minuti). Ker uredniki pišejo v `main`, pred lokalnim delom vedno zaženite `git pull --rebase`.

`npm test` preveri, da se polja v obrazcu ujemajo s shemami vsebin, ter meni in zavihke, seznam »Na tej strani«, obliko besedilnih strani in kartice oseb; vsako besedilno stran tudi upodobi z obliko in brez nje ter preveri, da se ni izgubila nobena beseda. Teče tudi na GitHubu pred vsako gradnjo. Po vsaki gradnji (`npm run build`) `scripts/page-header.test.mjs` preveri glave zgrajenih strani: fotografija se naloži takoj (ne »lazy«), razdelek O društvu ima povsod isto fotografijo in preliv med stranmi je ostal v CSS. Lokalni preizkus urejevalnika: `npx decap-server` v drugem oknu, nato `/admin/` ob `npm run dev`.

### Selitev na Neoserv: urejevalnik

Ob selitvi na www.ajda-dolenjska.si spremenite:

- `site_url` in `display_url` v [public/admin/config.yml](public/admin/config.yml);
- naslov prijave v nastavitvah strani na DecapBridge (`https://www.ajda-dolenjska.si/admin/index.html`);
- naslove v navodilih za urednike.

## Obrazci

Kontakt, včlanitev, prijava na dogodek in e-novice delujejo **brez strežnika**:

- Če v `.env` nastavite `PUBLIC_FORM_ENDPOINT` (npr. [Formspree](https://formspree.io/), [Web3Forms](https://web3forms.com/)), se podatki pošljejo tja.
- Če ne, se odpre e-poštni program obiskovalca s predizpolnjenim sporočilom (`site.forms.fallbackEmail`).
- E-novice: `PUBLIC_NEWSLETTER_ENDPOINT` (Mailchimp, Brevo, Buttondown ...) in enak mailto: nadomestek.

Kopirajte `.env.example` v `.env`. Obrazci imajo vabo za robote (honeypot) in obvezno soglasje.

## Iskanje

Iskanje na `/iskanje/` poteka v brskalniku nad datoteko `search-index.json`, ki nastane ob gradnji. Ne razlikuje šumnikov (»izobrazevanja« najde »Izobraževanja«). Dodatnih storitev ne potrebuje.

## Zasebnost

Zemljevidi (Google) se naložijo šele po kliku na gumb, pisave so lastne. Stran zato ne potrebuje piškotkovnega obvestila, dokler ne dodate analitike ali drugih vdelav. Besedilo na `/zasebnost/` je izhodišče in ga mora pregledati odgovorna oseba društva.

## Starejši naslovi

Stari naslovi WordPress (`/pridelovalci`, `/ekoloska-kmetija-*`, `/kontakti`, `/setveni-koledar`, `/category/galerija`) so preusmerjeni v [astro.config.mjs](astro.config.mjs).

## Predloge, ki jih je treba zamenjati

Naslednje je **vzorčno** in ga je treba nadomestiti z resničnim gradivom:

- **Fotografije.** Novice in kmetije brez svoje slike dobijo fotografijo iz knjižnice ([src/assets/photos/knjiznica/](src/assets/photos/knjiznica/), [src/lib/photos.ts](src/lib/photos.ts)); vsaka objava ima vedno isto. Knjižnico napolnite s fotografijami iz mape »Ajda-Oblikovanje/Slike-spletna-stran«. Vzorčni galeriji in PDF-ji so ustvarjeni z `node scripts/generate-sample-assets.mjs`. Prave fotografije dodajte v vsebine (`image:`).
- **Fotografije polja ajde** v [src/assets/photos/](src/assets/photos/) (glava domače strani, glave podstrani razen razdelka O društvu, uvod, pas »Včlanitev«) so z [Unsplash](https://unsplash.com/license) (brezplačna uporaba, navedba avtorja ni obvezna). Ko bo društvo imelo lastne fotografije, zamenjajte datoteke z istim imenom: `ajdovo-polje.jpg` (široka krajina z nebom v zgornji polovici), `ajda-cvet.jpg`, `cvetoca-ajda.jpg`. Vse strani razdelka O društvu imajo v glavi fotografijo društva `setev-na-njivi.jpg` (`SECTION_PHOTOS` v [src/lib/photos.ts](src/lib/photos.ts)); zato v tem razdelku polja »Slika v glavi strani« ne izpolnjujte: fotografija bi se med zavihki spet menjala, gradnja pa to zavrne.
- **Logotip.** Barvni (`logo-barvni.png`) in črni (`logo-crni.png`, za tiskovine; na strani se ne uporablja) logotip v [src/assets/brand/](src/assets/brand/) sta začasno narejena iz JPG datotek (prosojno ozadje). Ko bodo na voljo SVG datoteke, jih dodajte v isto mapo in zamenjajte ime datoteke v [src/assets/brand/logo.ts](src/assets/brand/logo.ts) (glava in noga ga prebereta od tam), nato preverite z `npm run build`. Ikona strani (`public/favicon.png`, `public/apple-touch-icon.png`) je izrez slikovnega dela logotipa; lahko jo zamenjate z `Ajda-favicon.png` iz mape »Ajda-Oblikovanje«.
- **Dogodki, novice, članki, galerije, dokumenti** so primeri. Izjema so podatki o kmetijah in kontaktih, prepisani s stare strani.
- **Vodstvo** vsebuje samo kontaktno osebo.
- **Davčna številka** v nogi je prepisana s stare strani (»SI79287379«); preverite oznako.

## Odprta vprašanja

- **Članski del** (iz načrta): `/clani/` je za zdaj pregled bližnjic za člane brez prijave, saj statična stran ne more varovati vsebin. Za pravo prijavo je treba izbrati gostovanje z zaščito (npr. Cloudflare Access ali Netlify z geslom) ali ločeno aplikacijo. Takrat se lahko gumba »Postani član« za prijavljene člane skrijeta (oznaka `data-join` je že na vseh).
- **Objave iz družbenih omrežij po #oznaki:** zahteva zunanjo storitev (npr. Behold, Elfsight) ali Meta API s ključem. Povezave do profilov nastavite v `site.social`; prikažejo se samo izpolnjene.
- **Prijava na dogodke z omejenim številom mest** in potrditvena e-pošta zahtevata zalednega ponudnika obrazcev.
- **Animacije:** na željo društva so fotografije mirne (brez približevanja), čebel, cvetnega prahu in oblakov ni več. Ostali so le razkrivanje ob drsenju, prehodi gumbov in mehak preliv med stranmi (Chrome, Edge, Safari); glava podstrani se ob vsakem kliku ne izrisuje znova; obiskovalci z vklopljenim »zmanjšanim gibanjem« vidijo stran brez premikanja.
