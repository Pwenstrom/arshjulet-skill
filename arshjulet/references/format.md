# Formatet för Årshjulet, version 1

Filnamn: `<namn>.arshjulet.json`, UTF-8, högst 1 000 000 byte för filer. Vid inklistring kontrollerar verktyget högst 1 000 000 tecken.

## Översta nivån

| Fält | Värde |
| --- | --- |
| `format` | alltid `"arshjulet"` |
| `version` | alltid `1` |
| `wheel` | själva hjulet |

## wheel

| Fält | Krav | Värde |
| --- | --- | --- |
| `title` | ja | högst 80 tecken. Står i hjulets mitt |
| `year` | ja | heltal 2000–2100, året då hjulet börjar |
| `startMonth` | nej | heltal 1–12, standard 1 (januari) |
| `categories` | ja | 1–8 kategorier. Den första ligger ytterst |
| `activities` | ja | 0–200 aktiviteter. Ordningen spelar ingen roll |

## categories

| Fält | Krav | Värde |
| --- | --- | --- |
| `id` | ja | valfri text, unik bland kategorierna |
| `name` | ja | högst 80 tecken |
| `color` | ja | `blue`, `green`, `yellow`, `purple`, `orange`, `teal`, `pink` eller `gray` |

## activities

| Fält | Krav | Värde |
| --- | --- | --- |
| `name` | ja | högst 80 tecken |
| `categoryId` | ja | id för en kategori |
| `start` | ja | `MM-DD`, första dagen |
| `end` | nej | `MM-DD`, sista dagen. Utelämnas när aktiviteten är en enda dag |
| `owner` | nej | ansvarig roll, högst 80 tecken |
| `note` | nej | högst 500 tecken |

`02-29` är tillåtet, eftersom datumen saknar år. Ligger `end` före `start` i hjulets ordning ritas aktiviteten över hjulets början. Behåll perioden om den stämmer med underlaget.

## Det importen rättar själv

Användaren får veta det i ett meddelande. `validate.mjs` visar samma sak som anmärkningar, så att du kan rätta det först.

- Okänd `categoryId`: aktiviteten läggs i kategorin Övrigt, som skapas om det finns plats.
- Okänd färg: en ledig färg väljs.
- För lång text: den kortas.

Dessutom tas årtalet bort tyst om ett datum är skrivet `ÅÅÅÅ-MM-DD`.

## Det importen inte tar emot

För stort underlag, ogiltig JSON, fel `format` eller `version`, saknad titel, felaktigt år eller startmånad, inga kategorier, kategorier med samma id, aktiviteter utan namn, datum som inte finns och för många kategorier eller aktiviteter. Felmeddelandet säger vilken aktivitet eller kategori det gäller.
