const GODISNJA_KAMATA = 4.5;

function izracunajKredit() {
    const iznos = parseFloat(document.getElementById('iznos').value);
    const mjeseci = parseInt(document.getElementById('rok').value);

    document.getElementById('iznosValue').innerText = iznos.toLocaleString('hr-HR') + " €";
    document.getElementById('rokValue').innerText = mjeseci + " mj.";

    const mjesecnaKamatnaStopa = (GODISNJA_KAMATA / 100) / 12;
    let mjesecnaRata = 0;

    if (mjesecnaKamatnaStopa === 0) {
        mjesecnaRata = iznos / mjeseci;
    } else {
        mjesecnaRata = iznos * (mjesecnaKamatnaStopa * Math.pow(1 + mjesecnaKamatnaStopa, mjeseci)) / (Math.pow(1 + mjesecnaKamatnaStopa, mjeseci) - 1);
    }

    const ukupnoZaOtplatu = mjesecnaRata * mjeseci;

    document.getElementById('prikazRata').innerText = mjesecnaRata.toFixed(2).replace('.', ',') + " €";
    document.getElementById('prikazUkupno').innerText = ukupnoZaOtplatu.toFixed(2).replace('.', ',') + " €";
}

function obradiZahtjev(format) {
    const ime = document.getElementById('ime').value.trim();
    const oib = document.getElementById('oib').value.trim();
    const zaposlenje = document.getElementById('zaposlenje').value;
    const primanja = document.getElementById('primanja').value.trim();

    if (!ime || !oib || !primanja) {
        alert("Molimo vas da ispunite sva polja u sekciji 'Osobni podaci klijenta'.");
        return;
    }

    if (oib.length !== 11 || isNaN(oib)) {
        alert("OIB mora sadržavati točno 11 znamenki.");
        return;
    }

    const iznos = document.getElementById('iznos').value;
    const mjeseci = document.getElementById('rok').value;
    const rata = document.getElementById('prikazRata').innerText;
    const ukupno = document.getElementById('prikazUkupno').innerText;
    const danasnjiDatum = new Date().toLocaleDateString('hr-HR');

    let tekstZaPreuzimanje = "";
    let tipDatoteke = "";
    let ekstenzija = "";

    if (format === 'xml') {
        ekstenzija = "xml";
        tipDatoteke = "text/xml;charset=utf-8;";
        
        tekstZaPreuzimanje = `<?xml version="1.0" encoding="UTF-8"?>\n` +
            `<zahtjevZaKredit>\n` +
            `    <metatagovi>\n` +
            `        <banka>Rizz Banka d.d.</banka>\n` +
            `        <datumPodnosenja>${danasnjiDatum}</datumPodnosenja>\n` +
            `        <statusZahtjeva>U obradi</statusZahtjeva>\n` +
            `    </metatagovi>\n` +
            `    <podaciOKlijentu>\n` +
            `        <imePrezime>${ime}</imePrezime>\n` +
            `        <oib>${oib}</oib>\n` +
            `        <statusZaposlenja>${zaposlenje}</statusZaposlenja>\n` +
            `        <mjesecnaPrimanja valuta="EUR">${primanja}</mjesecnaPrimanja>\n` +
            `    </podaciOKlijentu>\n` +
            `    <podaciOKreditu>\n` +
            `        <vrstaKredita>Gotovinski nenamjenski kredit</vrstaKredita>\n` +
            `        <iznosGlavnice valuta="EUR">${iznos}</iznosGlavnice>\n` +
            `        <rokOtplateMjeseci>${mjeseci}</rokOtplateMjeseci>\n` +
            `        <fiksnaKamataPostotak>${GODISNJA_KAMATA}</fiksnaKamataPostotak>\n` +
            `        <izracunataMjesečnaRata>${rata}</izracunataMjesečnaRata>\n` +
            `        <ukupnoZaOtplatuSKamatama>${ukupno}</ukupnoZaOtplatuSKamatama>\n` +
            `    </podaciOKreditu>\n` +
            `</zahtjevZaKredit>`;
    
    } else if (format === 'json') {
        ekstenzija = "json";
        tipDatoteke = "application/json;charset=utf-8;";

        const jsonObjekt = {
            metatagovi: {
                banka: "Rizz Banka d.d.",
                datumPodnosenja: danasnjiDatum,
                statusZahtjeva: "U obradi"
            },
            podaciOKlijentu: {
                imePrezime: ime,
                oib: oib,
                statusZaposlenja: zaposlenje,
                mjesecnaPrimanja: {
                    valuta: "EUR",
                    iznos: parseFloat(primanja)
                }
            },
            podaciOKreditu: {
                vrstaKredita: "Gotovinski nenamjenski kredit",
                iznosGlavnice: {
                    valuta: "EUR",
                    iznos: parseFloat(iznos)
                },
                rokOtplateMjeseci: parseInt(mjeseci),
                fiksnaKamataPostotak: GODISNJA_KAMATA,
                izracunataMjesecnaRata: rata,
                ukupnoZaOtplatuSKamatama: ukupno
            }
        };

        tekstZaPreuzimanje = JSON.stringify(jsonObjekt, null, 4);
    }

    const blob = new Blob([tekstZaPreuzimanje], { type: tipDatoteke });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    
    link.href = url;
    link.download = `kreditni_zahtjev_${oib}.${ekstenzija}`; 
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    alert(`Uspješno! Vaš ${format.toUpperCase()} zahtjev je generiran i preuzet.`);
}

window.onload = izracunajKredit;