# Resonance 0.9.1-alpha — telepítés és használat

1. A NovelAI **User Scripts** ablakában importáld a Native Bridge **0.9.0-alpha** `.naiscript` fájlt.
2. A Tampermonkeyban telepítsd a **0.9.1-alpha** `.user.js` fájlt. Mindkét komponensből egy példány legyen engedélyezve.
3. Tölts újra egy Text Adventure történetet. Nyisd meg a Resonance-t a szerkesztő eszköztárából.

## Szereplők, hangszerek és játékstílus

1. A **Participants / performers** résznél kattints a **+ Add participant** gombra. Írd be a karakter nevét, vagy válaszd ki a **Browse characters** listájából.
2. A **Musical role (optional)** mezőben válassz hangszert vagy szerepet, például **Acoustic guitar**, **Piano** vagy **DJ**. Saját hangszerhez válaszd az **Other** lehetőséget, és írd be a nevét.
3. Ha van név és szerep, megjelenik a **Performance profile**. Nyisd le, majd a **Skill** mezőben válassz szintet: **Beginner** (kezdő), **Intermediate** (középhaladó), **Advanced** (haladó) vagy **Professional** (profi). A **Use story context** a modellre bízza a szintet.
4. A **Reputation** mező az ismertséget kezeli az **Unknown** szinttől a **World star** szintig. A **Playing style** mezőbe írd, hogyan játszik a karakter, például `precise fingerpicking with soft dynamics`.

A **Vocals & acoustic guitar** szerepben az énekhez és az akusztikus gitárhoz külön profil nyílik meg. Mira így lehet profi gitáros és kezdő énekes ugyanabban a jelenetben. A Resonance ebben a böngészőben történetenként, karakterenként és hangszerenként megjegyzi a beállításokat.

![Mira Vale akusztikus gitárprofilja profi tudásszinttel és helyi ismertséggel](images/Resonance-guide-profile.jpg)

## Fesztiválok és előadók

1. Válaszd a **Festival performance** módot, vagy DJ-szetthez és más zenei módhoz nyisd le a **Festival & stage** részt, majd jelöld be a **Use a festival setting** opciót.
2. Írd be a fesztivál nevét, vagy keress ki egy kiadást a MusicBrainzben. A találat betöltheti a dátumot és a dokumentált helyszínt, és megjelenítheti az adatbázisban szereplő fellépőket. Az adatok kiadásonként eltérnek, a kereséshez nem kell setlist.fm-kulcs.
3. Add meg a színpadot, a fellépés helyét a műsorban, és a történetbeli fellépősort. A **Find a real artist** keresőből valódi előadót vagy együttest adhatsz hozzá a jelenethez. A szerepét a jelenethez te választod.
4. Válassz dalt, írd meg a DO-akciót, majd kattints az **Insert** és a NovelAI **Send** gombjára. A Bridge a zenés jelenethez felhasználja a profilokat és a fesztiválbeállításokat.

![Fiktív fellépés a Riverlight Festival nagyszínpadán](images/Resonance-guide-festival.jpg)

## Korábbi koncertműsorok a setlist.fm-en

1. Jelentkezz be a setlist.fm-en, és a **Settings → Apps** alatt regisztrálj saját alkalmazást és API-kulcsot. Ha angol alkalmazásleírást kér az oldal, ezt használhatod: „Resonance is a noncommercial NovelAI companion that displays past concert setlists for writing reference and links to the original listings.” [setlist.fm alkalmazásbeállítások](https://www.setlist.fm/settings/apps).
2. A NovelAI szerkesztőjében nyisd meg a **Resonance → Past concert setlists** részt. Kattints a **Set setlist.fm API key** gombra, add meg a kulcsot a felugró ablakban, majd ellenőrizd az **API key saved in Tampermonkey** üzenetet. Ugyanitt új kulcsot menthetsz, vagy üres értékkel törölheted a meglévőt.
3. Adj meg egy előadót és opcionálisan egy négyjegyű évszámot, majd kattints a **Find past concerts** gombra. A találatot lenyitva látod a dalokat és az eredeti koncertoldal linkjét.

A kulcsot a Tampermonkey tárolja, a szkript a setlist.fm keresési kérés fejléceként használja. A koncertműsor a panelben marad írói referenciaként. Ha a szolgáltató elutasítja a kulcsot, ellenőrizd, hogy az alkalmazáshoz regisztrált API-kulcsot adtad meg. [A keresés technikai leírása](https://api.setlist.fm/docs/1.0/resource__1.0_search_setlists.html) · [setlist.fm felhasználási feltételek](https://www.setlist.fm/help/terms).

![Az API-kulcs gombja a Past concert setlists rész tetején](images/Resonance-guide-setlist.jpg)

*A képeken a jelenlegi szkript helyi előnézete látszik mintaadatokkal.*

## DJ és új zenei jelenetek

Válaszd a **DJ set / track transition** módot. A keresőben kiválasztott szám lesz a következő dal. Ha átmenetet szeretnél, add meg a kifutó szám címét és opcionálisan az előadóját. A két szám a beküldött DO-szövegben is megjelenik, a modell pedig útmutatást kap a zenei váltáshoz. Az új módok között táncparkett, karaoke, próba vagy hangbeállás, koncert és ceremónia is van.

## Véletlenszerű rádióműsor

1. Nyisd le a **Random radio show** részt, és kattints a **Turn on** gombra.
2. Küldd be a beillesztett parancsot a NovelAI **Send** gombjával. A kapcsoló a jelenlegi történetre érvényes.
3. A későbbi, általad indított generálások időnként kaphatnak egy dalcímet és rövid műsorötletet. Mutass be a történetben egy hallható rádiót vagy streamet, ha szeretnéd, hogy a modell használja ezeket.
4. Leállításhoz válaszd a **Turn off** gombot, majd küldd be a parancsot.

A rádió 16 dal címéből és öt műsorhelyzetből választ. A dalokat és a műsorvezetői megszólalást a történet szövege jelenítheti meg. A Resonance nem játszik le hangot, és a rádiókapcsoló önállóan nem indít generálást.
