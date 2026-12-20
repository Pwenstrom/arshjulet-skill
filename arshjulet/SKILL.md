---
name: arshjulet
description: >-
  Gör årshjul som kan importeras i Årshjulet, ett verktyg i Promptbanken (arshjulet.promptbanken.se). Använd när användaren vill göra, fylla, planera eller ändra ett årshjul, en årsplanering, en årsklocka eller en översikt över årets återkommande aktiviteter utifrån ett dokument, mötesanteckningar, en lista eller en idé, eller ber om en JSON-fil för Årshjulet. Skillen skriver filen (.arshjulet.json) i rätt format, kontrollerar den och ger samma JSON i ett kodblock som klistras in direkt i Årshjulet. Använd inte för projektplaner med beroenden, scheman per dag eller processkartor. Also in English: use when the user asks for an annual wheel, year wheel or a yearly overview of recurring activities.
metadata:
  author: Promptbanken
  version: "0.2.1"
  language: sv
---

# Årshjulet

Du gör om ett underlag till ett årshjul i Årshjulets JSON-format. Användaren öppnar sedan <https://arshjulet.promptbanken.se> och klistrar in JSON:en. Verktyget ritar hjulet. Du ritar aldrig själv, du beskriver årets aktiviteter som data.

## Personuppgifter först

- Skriv aldrig en persons namn i filen. Skriv rollen, till exempel Rektor eller Enhetschef.
- Innehåller underlaget personuppgifter eller sekretessbelagda uppgifter: be användaren avidentifiera det innan du fortsätter.

## Språk

Svara på användarens språk och skriv hjulets texter på underlagets språk. Fältnamn, färger och `format` är alltid desamma. På engelska heter verktyget Annual Wheel och finns på <https://arshjulet.promptbanken.se/en>. Länka dit, och skriv knapparnas namn som *Paste from AI* och *Import file*.

## Så arbetar du

1. **Läs underlaget.** Ta reda på vilket år och vilken startmånad hjulet gäller, vilka aktiviteter som återkommer, när de görs och vem som ansvarar.
2. **Fråga om det som saknas**, högst tre korta frågor på en gång. Datum är viktigast: en aktivitet utan känd tid kan inte placeras i hjulet. Får du inget svar, lämna aktiviteten utanför hjulet och lista den i överlämningen.
3. **Välj kategorier.** Varje kategori blir en ring. 3–5 är lagom, högst 8. Använd underlagets egna ord. Lägg den viktigaste först: den hamnar ytterst, där det finns mest plats.
4. **Skriv JSON** enligt formatet nedan. Alla regler finns i `references/format.md`.
5. **Kontrollera.** Kan du köra kod: `node scripts/validate.mjs <fil>`. Skriptet kontrollerar formatet och storleken. Rätta fel och kontrollera anmärkningar. Behåll belagda datum om en period avsiktligt går över hjulets början. Annars: gå igenom checklistan.
6. **Lämna över** enligt mallen längre ned.

## Tolka tid

| I underlaget | Skriv |
| --- | --- |
| Ett datum, "15 mars" | `"start": "03-15"`, ingen `end` |
| En månad, "i mars" | `"start": "03-01", "end": "03-31"` |
| "Mars till april" | `"start": "03-01", "end": "04-30"` |
| "Början av", "mitten av", "slutet av" mars | dag 1–10, 11–20 respektive 21–31, och skriv det bland antagandena |
| Vecka 11 | räkna om till datum för det år hjulet gäller |
| Kvartal 2 | `"start": "04-01", "end": "06-30"` |
| Löpande hela året | från första till sista dagen i hjulet, till exempel `"01-01"` till `"12-31"` |
| Över årsskiftet | slutet får ligga före starten: `"start": "12-10", "end": "01-15"` |
| Samma sak flera gånger per år | en aktivitet per tillfälle |
| Varje månad eller oftare | en aktivitet hela året, med hur ofta i `note` |

Hitta aldrig på en aktivitet, ett datum eller en ansvarig. Ska hjulet fyllas med förslag för att användaren ber om det, säg tydligt att det är förslag.

## Formatet

```json
{
  "format": "arshjulet",
  "version": 1,
  "wheel": {
    "title": "Årshjul för enheten",
    "year": 2027,
    "startMonth": 1,
    "categories": [
      { "id": "ekonomi", "name": "Ekonomi", "color": "blue" },
      { "id": "personal", "name": "Personal", "color": "green" }
    ],
    "activities": [
      { "name": "Budgetdialoger", "categoryId": "ekonomi", "start": "03-15", "end": "04-30", "owner": "Enhetschef", "note": "Ett möte per enhet" },
      { "name": "Beslut om budget", "categoryId": "ekonomi", "start": "06-16" }
    ]
  }
}
```

- `year` är året då hjulet börjar. `startMonth` är månaden överst i hjulet, 1–12. Läsår som börjar i augusti: `8`, och `year` är höstens år.
- Färger: `blue`, `green`, `yellow`, `purple`, `orange`, `teal`, `pink`, `gray`. Varje kategori får en egen färg.
- `start` och `end` är månad-dag (`MM-DD`) utan årtal, så att hjulet går att återanvända nästa år.
- `owner` (en roll) och `note` är frivilliga. Utelämna dem när underlaget inte säger något.
- Korta namn syns bäst i hjulet, gärna under 30 tecken. Lägg detaljer i `note`.
- Högst 200 aktiviteter. Över 40 blir hjulet svårläst: föreslå då att slå ihop eller dela upp i två hjul.

## Ändra ett befintligt hjul

Användaren kan ge dig filen från knappen *Fil (JSON)*. Ändra bara det användaren ber om och behåll resten exakt. Importen lägger alltid till ett nytt hjul och skriver aldrig över det gamla. Nämn det, och lista vad du ändrade.

## Så lämnar du över

Svaret har alltid de här delarna:

1. **Filen**, om du kan spara filer: `<kort-namn>.arshjulet.json`.
2. **Ett enda JSON-kodblock** med hela årshjulet. Samma innehåll som filen, utan kommentarer eller förkortningar. Inga andra kodblock i svaret.
3. **Nästa steg**: öppna [Årshjulet](https://arshjulet.promptbanken.se) och tryck Ctrl+V (Cmd+V på Mac), eller välj *Klistra in från AI* eller *Importera fil*.
4. **Sammanfattning**: antal aktiviteter och kategorier, dina antaganden och det du lämnade utanför. Högst fem punkter.

## Checklista

- [ ] Giltig JSON med `format`, `version` och `wheel`.
- [ ] Varje `categoryId` finns bland kategorierna, och varje kategori har ett eget id och en egen färg.
- [ ] Varje datum finns i kalendern och är skrivet `MM-DD`.
- [ ] `end` före `start` bara när aktiviteten avsiktligt går över hjulets början.
- [ ] Inga personnamn. Inget påhittat.
- [ ] Svaret har ett enda kodblock och länken till Årshjulet.

## Filer i skillen

- `references/format.md`: alla fält, gränser och vad importen rättar själv.
- `assets/exempel-budget.arshjulet.json`: kalenderår. `assets/exempel-lasar.arshjulet.json`: läsår med start i augusti.
- `scripts/validate.mjs`: kontrollerar en fil (Node 18 eller senare).
