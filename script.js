// 1. Ku kaydi xogta bilowga ah Local Storage
if (localStorage.getItem("zaadBalance") === null) {
  localStorage.setItem("zaadBalance", "500"); // Hadhaaga: $500
}
if (localStorage.getItem("zaadPin") === null) {
  localStorage.setItem("zaadPin", "1234"); // PIN-ka sirta ah: 1234
}
if (localStorage.getItem("zaadHistory") === null) {
  localStorage.setItem("zaadHistory", "Ma jiro wax dhaqdhaqaaq ah weli.");
}

// Marxaladda uu marayo barnaamijku (PIN -> MENU -> SUBMENU)
let currentStep = "PIN";
let activeOption = "";

// Riixitaanka badhanka Enter ee keyboard-ka
document.getElementById("ussd-input").addEventListener("keypress", function (e) {
  if (e.key === "Enter") {
    processUSSD();
  }
});

// Soo bandhig 9-ka Option ee Zaad
function showMainMenu() {
  currentStep = "MENU";
  const display = document.getElementById("ussd-display");
  display.innerHTML = `
    <p class="title">ZAAD SERVICE - Dooro:</p>
    1. Itus Hadhaaga (Check Balance)<br>
    2. Lacag Dirid (Send Money)<br>
    3. Ku shubo Kaadhka (Airtime)<br>
    4. Lacag Bixinta (Pay Bill)<br>
    5. Dhaqdhaqaaqa (Mini Statement)<br>
    6. Ku darso Lacag (Deposit)<br>
    7. Beddel PIN-ka (Change PIN)<br>
    8. Eeg Lambarkaaga (My Number)<br>
    9. Ka Bax (Exit)
  `;
}

// Maamulidda waxa uu qofku geliyo (if ... else)
function processUSSD() {
  const inputEl = document.getElementById("ussd-input");
  const val = inputEl.value.trim();
  const display = document.getElementById("ussd-display");

  let balance = parseFloat(localStorage.getItem("zaadBalance"));
  let savedPin = localStorage.getItem("zaadPin");

  // MARXALADDA 1: HUBINTA PIN-KA
  if (currentStep === "PIN") {
    if (val === savedPin) {
      showMainMenu();
    } else {
      display.innerHTML = `
        <p class="title" style="color:#ff5c5c;">PIN KHALDAN!</p>
        <p>Fadlan isku day mar kale. Geli PIN-kaaga:</p>
      `;
    }

  // MARXALADDA 2: DOORASHADA 9-KA OPTION
  } else if (currentStep === "MENU") {
    if (val === "1") {
      // 1. Check Balance
      display.innerHTML = `
        <p class="title">HADHAAGAAGA ZAAD</p>
        <p>Hadhaagaagu waa: <strong>$${balance.toFixed(2)}</strong></p>
        <p class="hint">Riix Cancel si aad u noqoto.</p>
      `;
      currentStep = "DONE";

    } else if (val === "2") {
      // 2. Send Money
      currentStep = "SUB";
      activeOption = "SEND_MONEY";
      display.innerHTML = `<p class="title">LACAG DIRID</p><p>Geli lambarka iyo lacagta (Tusaale: 0634000000 50):</p>`;

    } else if (val === "3") {
      // 3. Ku shubo Kaadhka (Airtime)
      currentStep = "SUB";
      activeOption = "AIRTIME";
      display.innerHTML = `<p class="title">KU SHUBO KAADHKA</p><p>Geli lacagta kaadhka aad ku shubanayso ($):</p>`;

    } else if (val === "4") {
      // 4. Lacag Bixinta (Merchant / Bill)
      currentStep = "SUB";
      activeOption = "PAY_BILL";
      display.innerHTML = `<p class="title">LACAG BIXIN</p><p>Geli lambarka ganacsiga iyo lacagta (Tusaale: 500123 20):</p>`;

    } else if (val === "5") {
      // 5. Mini Statement (History)
      const history = localStorage.getItem("zaadHistory");
      display.innerHTML = `
        <p class="title">DHAQDHAQAAQII U DAMBEEYAY</p>
        <p>${history}</p>
        <p class="hint">Riix Cancel si aad u noqoto.</p>
      `;
      currentStep = "DONE";

    } else if (val === "6") {
      // 6. Ku darso Lacag (Deposit)
      currentStep = "SUB";
      activeOption = "DEPOSIT";
      display.innerHTML = `<p class="title">KU DARSO LACAG</p><p>Geli lacagta aad ku darayso hadhaaga ($):</p>`;

    } else if (val === "7") {
      // 7. Beddel PIN-ka
      currentStep = "SUB";
      activeOption = "CHANGE_PIN";
      display.innerHTML = `<p class="title">BEDDEL PIN-KA</p><p>Geli PIN-ka cusub (4 lambar):</p>`;

    } else if (val === "8") {
      // 8. My Number
      display.innerHTML = `
        <p class="title">MACLUUMAADKAAGA</p>
        <p>Lambarkaagu waa: <strong>063-4445566</strong></p>
        <p class="hint">Riix Cancel si aad u noqoto.</p>
      `;
      currentStep = "DONE";

    } else if (val === "9") {
      // 9. Exit
      resetUSSD();

    } else {
      display.innerHTML = `<p style="color:#ff5c5c;">Doorasho khaldan! Fadlan geli 1 ilaa 9.</p>`;
    }

  // MARXALADDA 3: FULINTA HAWSHA LA DOORTAY
  } else if (currentStep === "SUB") {
    if (activeOption === "SEND_MONEY" || activeOption === "PAY_BILL") {
      const parts = val.split(" ");
      const target = parts[0];
      const amount = parseFloat(parts[1]);

      if (!target || isNaN(amount) || amount <= 0) {
        display.innerHTML = `<p style="color:#ff5c5c;">Qaab khaldan! U qor sida: 0634000000 10</p>`;
      } else if (amount > balance) {
        display.innerHTML = `<p style="color:#ff5c5c;">Hadhaagaagu kuma filna ($${balance.toFixed(2)}).</p>`;
      } else {
        balance -= amount;
        localStorage.setItem("zaadBalance", balance.toString());
        const msg = `Waxaad $${amount.toFixed(2)} u dirtay ${target}. Hadhaaga: $${balance.toFixed(2)}`;
        localStorage.setItem("zaadHistory", msg);
        display.innerHTML = `<p class="title">WAAD GUULAYSATAY ✅</p><p>${msg}</p>`;
        currentStep = "DONE";
      }

    } else if (activeOption === "AIRTIME") {
      const amount = parseFloat(val);
      if (isNaN(amount) || amount <= 0 || amount > balance) {
        display.innerHTML = `<p style="color:#ff5c5c;">Lacag khaldan ama hadhaaga oo yar.</p>`;
      } else {
        balance -= amount;
        localStorage.setItem("zaadBalance", balance.toString());
        const msg = `Waxaad ku shubatay $${amount.toFixed(2)} kaadhka hadalka.`;
        localStorage.setItem("zaadHistory", msg);
        display.innerHTML = `<p class="title">WAAD GUULAYSATAY ✅</p><p>${msg}</p>`;
        currentStep = "DONE";
      }

    } else if (activeOption === "DEPOSIT") {
      const amount = parseFloat(val);
      if (isNaN(amount) || amount <= 0) {
        display.innerHTML = `<p style="color:#ff5c5c;">Geli lacag sax ah.</p>`;
      } else {
        balance += amount;
        localStorage.setItem("zaadBalance", balance.toString());
        const msg = `Waxaad ku daratay $${amount.toFixed(2)}. Hadhaaga: $${balance.toFixed(2)}`;
        localStorage.setItem("zaadHistory", msg);
        display.innerHTML = `<p class="title">WAAD GUULAYSATAY ✅</p><p>${msg}</p>`;
        currentStep = "DONE";
      }

    } else if (activeOption === "CHANGE_PIN") {
      if (val.length === 4 && !isNaN(val)) {
        localStorage.setItem("zaadPin", val);
        display.innerHTML = `<p class="title">PIN WAA LA BEDDELAY ✅</p><p>PIN-kaaga cusub waa: <strong>${val}</strong></p>`;
        currentStep = "DONE";
      } else {
        display.innerHTML = `<p style="color:#ff5c5c;">PIN-ku waa inuu noqdaa 4 lambar!</p>`;
      }
    }
  }

  inputEl.value = "";
  inputEl.focus();
}

// Badhanka Cancel wuxuu dib ugu celinayaa bilowga (PIN)
function resetUSSD() {
  currentStep = "PIN";
  activeOption = "";
  document.getElementById("ussd-input").value = "";
  document.getElementById("ussd-display").innerHTML = `
    <p class="title">ZAAD SERVICE</p>
    <p>Fadlan geli PIN-kaaga sirta ah:</p>
    <p class="hint">(PIN-kaagu waa: ${localStorage.getItem("zaadPin")})</p>
  `;
}