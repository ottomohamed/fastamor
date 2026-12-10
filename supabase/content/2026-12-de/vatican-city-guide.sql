update articles set
  title_de = $t$Vatikanstadt: Petersdom, Sixtinische Kapelle und Museen$t$,
  excerpt_de = $e$Dein Besuch im Vatikan: Petersdom, Sixtinische Kapelle und Vatikanische Museen, mit praktischen Tipps zu Kleidung, Tickets und der besten Besuchszeit.$e$,
  body_de = $b$<h2>Vatikanstadt: der kleinste Staat der Welt mit großer Ausstrahlung</h2>
    <p>Die Vatikanstadt ist mehr als nur der kleinste souveräne Staat der Welt: Hier verdichten sich Jahrhunderte von Geschichte, Glauben und menschlicher Schaffenskraft. Mit seinem einzigartigen künstlerischen Erbe empfängt dieser heilige Ort jedes Jahr Millionen Menschen, die Ruhe und zeitlose Schönheit suchen.</p>

    <div style="margin:30px 0; background:#1a1a2e; border-radius:20px; padding:20px; text-align:center">
        <img loading="lazy" decoding="async" src="https://www.fastamor.com/media/057383793ecf441904ac.webp" alt="Petersplatz" style="width:100%; max-width:600px; border-radius:16px">
        <h3 style="color:#ffd700; margin-top:15px">🏛️ Vatikan | Ein Ort für die Seele</h3>
    </div>

    <h3>Petersdom: Meisterwerk der Renaissance</h3>
    <div style="margin:20px 0; text-align:center">
        <img loading="lazy" decoding="async" src="https://www.fastamor.com/media/a39d7c43f48050baae17.webp" alt="Pietà von Michelangelo" style="width:100%; max-width:600px; border-radius:16px">
    </div>
    <p>Der Petersdom gilt als Höhepunkt der Renaissance-Architektur. Entworfen von Baumeistern wie Bramante und Michelangelo, beeindruckt er mit seinen gewaltigen Dimensionen und unzähligen Details. Im Inneren siehst du die berühmte Pietà, bei der Michelangelo den Marmor scheinbar in lebendiges Gefühl verwandelt hat.</p>

    <h3>Die Sixtinische Kapelle: Michelangelos Meisterwerk</h3>
    <div style="margin:20px 0; text-align:center">
        <img loading="lazy" decoding="async" src="https://www.fastamor.com/media/6f817ee4822bc8916f0e.webp" alt="Decke der Sixtinischen Kapelle" style="width:100%; max-width:600px; border-radius:16px">
    </div>
    <p>Die Sixtinische Kapelle zählt zu den größten Kunstschätzen der Welt. Ihre Decke, die Michelangelo zwischen 1508 und 1512 ausmalte, zeigt Szenen aus der Schöpfungsgeschichte, darunter die berühmte „Erschaffung Adams“.</p>

    <h3>Tipps für deinen Besuch</h3>
    <p>👗 Kleide dich angemessen: Schultern und Knie müssen bedeckt sein.<br>
    🎫 Buche Tickets für die Museen vorab online, um lange Schlangen zu vermeiden.<br>
    ⏰ Beste Besuchszeit: früh am Morgen oder unter der Woche.<br>
    🗣️ Eine Führung lohnt sich, wenn du mehr über die Geschichte erfahren willst.</p>$b$,
  updated_at = now()
where slug = 'vatican-city-guide' and status = 'published';
