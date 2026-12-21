// Drawings used inside a stop ("guide" in the data files). Our own simple diagrams, not to scale.
window.TRIP_GUIDES = {
  // Order and sides from the official Terminal 3 arrival map: https://tokyo-haneda.com/en/flight/int/arr_step.html
  // You walk up the drawing, so left and right match what you see.
  haneda: `<figure class="guide"><svg viewBox="0 0 340 388" role="img" aria-label="Walking route at Haneda Terminal 3, all on floor 2F: from the gate to immigration, bag claim, customs and the Arrival Lobby, straight on past the information desk, then the Keikyu Line gates on the right. The Tokyo Monorail gates are on the left.">
    <rect class="air" x="20" y="198" width="300" height="184" rx="14"/><path class="hall" d="M34 128h272a10 10 0 0 1 10 10v46a10 10 0 0 1-10 10H34a10 10 0 0 1-10-10v-46a10 10 0 0 1 10-10zM128 8h84v126h-84z"/>
    <rect class="mono" x="14" y="26" width="106" height="52" rx="10"/><rect class="keikyu" x="220" y="26" width="110" height="52" rx="10"/>
    <path class="way" d="M170 356V52h40"/><path class="tip" d="M206 43l14 9-14 9z"/>
    <g class="node"><circle cx="170" cy="356" r="13"/><circle cx="170" cy="310" r="13"/><circle cx="170" cy="264" r="13"/><circle cx="170" cy="218" r="13"/><circle cx="170" cy="162" r="13"/><circle cx="170" cy="52" r="13"/></g>
    <g class="n"><text x="170" y="361">1</text><text x="170" y="315">2</text><text x="170" y="269">3</text><text x="170" y="223">4</text><text x="170" y="167">5</text><text x="170" y="57">6</text></g>
    <g class="t"><text x="194" y="361">Gate</text><text x="194" y="315">Immigration</text><text x="194" y="269">Bag claim</text><text x="194" y="223">Customs</text><text x="194" y="167">Arrival Lobby</text></g>
    <g class="s"><text x="152" y="109" text-anchor="end" class="desk">?</text><text x="120" y="112" text-anchor="end">Information desk</text></g><circle class="ring" cx="148" cy="104" r="10"/>
    <g class="on"><text x="275" y="48">Keikyu gates</text><text x="275" y="66">To City Center</text></g><g class="off"><text x="67" y="48">Tokyo</text><text x="67" y="66">Monorail gates</text></g>
  </svg><figcaption>Walk up the drawing. Everything is on one floor, 2F. The Keikyu gates are on your right after the lobby, and the escalator inside goes down to the platform. <a href="https://tokyo-haneda.com/en/flight/int/arr_step.html" target="_blank" rel="noopener">Official Terminal 3 map</a></figcaption></figure>`
};
