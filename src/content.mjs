// All editable copy of the home page. The guided check has its texts in site/js/check.js, the tools in site/js/tools.js.
// Legal figures: docs/03-build-notes.md.
export const SERVICES = [
  ['Bußgeld und Fahrverbot', 'cam', 'Geblitzt, Rotlicht, Abstand oder Handy: Ich prüfe Messung, Foto und Fristen und lege rechtzeitig Einspruch ein.'],
  ['Unfall und Schadensersatz', 'car', 'Reparatur ist nur der Anfang. Ich fordere alles ein, was Ihnen nach dem Unfall zusteht.'],
  ['Führerschein und Punkte', 'card', 'Fahrverbot, Entziehung oder MPU: Wir klären, was sich planen, abwenden oder anfechten lässt.'],
  ['Strafvorwurf im Verkehr', 'file', 'Unfallflucht, Alkohol, Nötigung: Erst schweigen, dann die Akte lesen, dann antworten.']
];

export const REASONS = [['glass', 'Messung und Eichung', 'War das Gerät geeicht, richtig aufgestellt und das Schild zu sehen?'], ['clock', 'Foto und Fristen', 'Sind Sie zu erkennen? Kam der Bescheid rechtzeitig?']];

// BKatV Anhang Tabelle 1 c), innerorts, Pkw: [label, fine, share of the 800 euro maximum]
export const FINES = [['21 bis 25 km/h zu schnell', '115 €', 14.4], ['31 bis 40 km/h zu schnell', '260 €', 32.5], ['41 bis 50 km/h zu schnell', '400 €', 50], ['Mehr als 70 km/h zu schnell', '800 €', 100]];

export const CLAIMS = [
  ['Mein Auto muss repariert werden', 'Reparatur oder ein vergleichbares Auto', 1], ['Mein Auto ist jetzt ein Unfallwagen', 'Wertminderung'], ['Der Schaden ist mehr als ein Kratzer', 'Eigenes Gutachten'],
  ['Ich brauche solange ein anderes Auto', 'Mietwagen oder Nutzungsausfall'], ['Ich wurde verletzt', 'Schmerzensgeld und Verdienstausfall']
];

export const TALK = [['Sind Sie gefahren?', 'Ja, aber ich habe nichts gemerkt.'], ['Haben Sie den Knall nicht gehört?', 'Das Radio war laut.'], ['Warum haben Sie nicht angehalten?', 'Ich hatte es eilig.']];

export const STEPS = [
  ['Sie schicken mir die Post', 'Bescheid, Anhörungsbogen oder Unfalldaten. Notieren Sie das Datum auf dem gelben Umschlag.'],
  ['Ich fordere die Akte an', 'Vorher äußern wir uns nicht. Läuft eine Frist, lege ich zuerst Einspruch ein.'],
  ['Sie bekommen eine Einschätzung', 'Was in der Akte steht, was dafür und was dagegen spricht und was es kostet.'],
  ['Sie entscheiden', 'Weitermachen, verhandeln oder es dabei belassen. Ein Einspruch lässt sich zurücknehmen.']
];

export const COSTS = [
  ['Nach einem Unfall', 'Die Gegenseite', 'Haftet sie, gehören erforderliche Anwaltskosten in der Regel zum Schaden. Bei einer Mitschuld wird anteilig ersetzt.'],
  ['Mit Rechtsschutz', 'Ihre Versicherung', 'Haben Sie eine Verkehrsrechtsschutzversicherung, frage ich die Kostenzusage für Sie an. Eine Selbstbeteiligung tragen Sie selbst.'],
  ['Ohne Versicherung', 'Sie, mit festem Rahmen', 'Das Erstgespräch kostet höchstens 190 € netto, für Verbraucher und wenn nichts anderes vereinbart ist (§ 34 RVG). Alles Weitere folgt dem Rechtsanwaltsvergütungsgesetz oder einer schriftlichen Vereinbarung. Den Preis nenne ich Ihnen vorher.']
];

export const FAQ = [
  ['Die zwei Wochen sind vorbei. Ist noch etwas möglich?', 'Wer die Frist ohne eigenes Verschulden versäumt hat, etwa wegen Krankheit oder Urlaub, kann Wiedereinsetzung in den vorigen Stand beantragen. Dafür bleibt nur eine Woche, sobald das Hindernis weggefallen ist. Rufen Sie deshalb am selben Tag an.'],
  ['Muss ich den Anhörungsbogen zurückschicken?', 'Ihre Personalien müssen stimmen. Sind sie falsch oder unvollständig, müssen Sie sie berichtigen. Zum Vorwurf selbst müssen Sie nichts angeben. Schicken Sie den Bogen nicht mit einer spontanen Erklärung zurück, sondern lassen Sie zuerst die Akte prüfen.'],
  ['Wann verjährt ein Tempoverstoß?', 'Die Verfolgung von Ordnungswidrigkeiten nach § 24 Abs. 1 StVG verjährt nach aktueller Fassung des § 26 Abs. 3 StVG in sechs Monaten. Bestimmte Schritte der Behörde unterbrechen die Frist, etwa der Versand des Anhörungsbogens an Sie. Welche Fassung für Ihre Tat gilt, prüfe ich anhand der Akte.'],
  ['Wer bezahlt den Anwalt nach einem Unfall?', 'Haftet die Gegenseite, gehören erforderliche Anwaltskosten in der Regel zum Schaden, den deren Versicherung ersetzt. Bei einer Mitschuld wird entsprechend gequotelt.'],
  ['Ich bin nicht selbst gefahren. Was nun?', 'Halter und Fahrer sind zwei Dinge. Einen nahen Angehörigen müssen Sie nicht belasten. Bleibt der Fahrer unbekannt, kann die Behörde für die Zukunft ein Fahrtenbuch anordnen.']
];

