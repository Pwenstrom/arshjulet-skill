# Årshjulet / Annual Wheel

En skill från Promptbanken som gör om en lista, ett dokument eller mötesanteckningar till ett årshjul. Skillen skapar JSON i Årshjulets format. Verktyget ritar hjulet i webbläsaren.

## Installera

För terminalbaserade agenter som stöds av [Skills CLI](https://www.skills.sh/docs/cli), till exempel Claude Code, Codex och GitHub Copilot:

```sh
npx skills add Pwenstrom/arshjulet-skill --skill arshjulet
```

Välj den agent du vill installera i. ChatGPT:s webbaserade skills och Claude på webben använder i stället [skillens ZIP-fil](https://arshjulet.promptbanken.se/skill/arshjulet.zip) där uppladdning av skills stöds. Terminalkommandot gäller inte Microsoft 365 Copilot.

## Prova

> Gör ett årshjul för 2027 som börjar i januari. Vi har bokslut i januari, budgetdialoger från 15 mars till 30 april och verksamhetsplanering i november. Gissa inte vem som ansvarar.

Klistra in JSON-svaret i [Årshjulet](https://arshjulet.promptbanken.se/). Utan installerad skill finns en instruktion att kopiera direkt på sidan. Använd fiktiva eller avidentifierade underlag när du testar.

**English:** This skill turns notes or a list into Annual Wheel JSON. Paste the result into [Annual Wheel](https://arshjulet.promptbanken.se/en). Use the same CLI command for supported terminal agents, or download the ZIP for compatible web interfaces.

Version **0.2.1**. Se [SKILL.md](arshjulet/SKILL.md) för arbetssättet och [formatet](arshjulet/references/format.md) för regler och gränser.