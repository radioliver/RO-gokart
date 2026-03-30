let termekek = [];
let kosar = [];


async function fetchProducts() {

    try {

        console.log("Adatok lekérése indult...");

        const response = await fetch('http://localhost/get_data.php');

        if (!response.ok) {
            throw new Error("Hiba a hálózati kérésben");
        }

        const adatok = await response.json();

        console.log("Sikeresen megérkeztek az adatok:", adatok);

        termekek = adatok;

        const grid = document.getElementById('termek-lista');


        if (adatok.length === 0) {
            grid.innerHTML = "<h3>Az adatbázis üres!</h3>";
            return;
        }


        grid.innerHTML = adatok.map(t => `
        
            <div class="termek-kartya">

                <img src="${t.kep}" alt="${t.termek_nev}" 
                onerror="this.src='https://via.placeholder.com/300x200?text=Nincs+kép'">

                <div class="card-body">

                    <p><strong>${t.gyarto}</strong></p>

                    <h3>${t.termek_nev}</h3>

                    <p class="tech-infok">
                        ${t.technikai_ertek1},
                        ${t.technikai_ertek2}
                    </p>

                    <div class="ar">
                        ${Number(t.ar).toLocaleString()} Ft
                    </div>

                    <button class="kosar-btn" onclick="kosarba(${t.id})">
                        Kosárba
                    </button>

                </div>

            </div>

        `).join('');

    }

    catch (err) {

        console.error("Hiba történt:", err);

        document.getElementById('termek-lista').innerHTML =
            "Sajnos nem sikerült betölteni a termékeket.";

    }

}

window.onload = fetchProducts;



function kosarba(id) {

    const item = termekek.find(t => t.id == id);

    kosar.push(item);

    updateCart();

}



function updateCart() {

    document.getElementById('db-szamlalo').innerText = kosar.length;

    const list = document.getElementById('kosar-elemek');

    let total = 0;


    list.innerHTML = kosar.map((item, index) => {

        total += Number(item.ar);

        return `
        
        <div class="cart-item">

            <span>${item.termek_nev}</span>

            <strong>
                ${Number(item.ar).toLocaleString()} Ft
            </strong>

            <button onclick="removeItem(${index})">
                X
            </button>

        </div>
        
        `;

    }).join('');


    document.getElementById('vegosszeg').innerText =
        total.toLocaleString();

}



function removeItem(index) {

    kosar.splice(index, 1);

    updateCart();

}



function valtas(hova) {

    document.getElementById('termek-szekcio').style.display =
        hova === 'termekek' ? 'block' : 'none';

    document.getElementById('kosar-szekcio').style.display =
        hova === 'kosar' ? 'block' : 'none';

}



document.getElementById('rendeles-form')
.addEventListener('submit', function(e) {

    e.preventDefault();

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    const nev = document.getElementById('vevo-nev').value;

    const datum = new Date().toLocaleString('hu-HU');

    doc.setFont("helvetica", "normal");    

    doc.setFontSize(20);
    doc.text("SZÁMLA - KL-ZsJZ-RO Webáruház", 20, 20);

    doc.setFont("helvetica", "normal"); 
    doc.setFontSize(12);
    doc.text(`Vásárló : ${nev}`, 20, 40);
    doc.text(`Dátum : ${datum}`, 20, 50);

    doc.line(20, 55, 190, 55);


    let y = 65;

    kosar.forEach(item => {

        doc.text(`${item.gyarto} ${item.termek_nev}`, 20, y);

        doc.text(
            `${Number(item.ar).toLocaleString()} Ft`,
            150,
            y
        );

        y += 10;

    });


    doc.line(20, y, 190, y);

    doc.text(
        `Összes: ${document.getElementById('vegosszeg').innerText} Ft`,
        150,
        y + 10
    );


    alert("Fizetés sikeres!");

    doc.save("szamla.pdf");

    kosar = [];

    updateCart();

    valtas('termekek');

});