document.getElementById("userForm").addEventListener("submit", function(e) {
    e.preventDefault(); // sustabdo formos persikrovimą

    const formData = new FormData(this);
    const data = {};

    // surenkam visus formos duomenis į objektą
    formData.forEach((value, key) => {
        data[key] = value;
    });

    // 1) Parodyti objektą konsolėje
    console.log(data);

    // 2) Atvaizduoti rezultatą po forma
    const resultBox = document.getElementById("resultContainer");
    resultBox.innerHTML = `
        <h3>Jūsų įvesti duomenys:</h3>
        <p><strong>Vardas:</strong> ${data.name}</p>
        <p><strong>Pavardė:</strong> ${data.surname}</p>
        <p><strong>Telefonas:</strong> ${data.phone}</p>
        <p><strong>Adresas:</strong> ${data.address}</p>
        <p><strong>El. paštas:</strong> ${data.email}</p>

        <p><strong>Vidurkis:</strong> ${data.name} ${data.surname} ${((parseFloat(data.rating_site) + parseFloat(data.rating_skill) + parseFloat(data.rating_balloons)) / 3).toFixed(2)}/10</p>
        
        <div class="alert alert-success mt-3">
            ✔️ Duomenys sėkmingai išsiųsti!
        </div>
    `});
    // ====== REALAUS LAIKO VALIDACIJA ======

const form = document.getElementById("userForm");
const inputs = form.querySelectorAll("input");

// Pagalbinės funkcijos regex'ams
const patterns = {
    name: /^[A-Za-zÀ-ž\s]+$/,       // tik raidės
    surname: /^[A-Za-zÀ-ž\s]+$/,    // tik raidės
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, // el. paštas
    address: /^[A-Za-z0-9À-ž\s.,-]+$/ // tekstas + skaičiai
};

// Funkcija: rodyti klaidos pranešimą
function showError(input, message) {
    input.classList.add("is-invalid");
    input.classList.remove("is-valid");

    let error = input.nextElementSibling;
    if (!error || !error.classList.contains("error-msg")) {
        error = document.createElement("div");
        error.className = "error-msg text-danger mt-1";
        input.insertAdjacentElement("afterend", error);
    }
    error.textContent = message;
}

// Funkcija: paslėpti klaidos pranešimą
function clearError(input) {
    input.classList.remove("is-invalid");
    input.classList.add("is-valid");

    let error = input.nextElementSibling;
    if (error && error.classList.contains("error-msg")) {
        error.remove();
    }
}

// Pagrindinė tikrinimo funkcija
function validateInput(input) {
    const value = input.value.trim();
    const name = input.name;

    // LAZY VALIDATION — jei dar nepaliestas, nerodome klaidų
    if (input.dataset.touched === "false") return true;

    if (value === "") {
        showError(input, "Laukas negali būti tuščias");
        return false;
    }

    if (name === "name" && !patterns.name.test(value)) {
        showError(input, "Vardas gali būti sudarytas tik iš raidžių");
        return false;
    }

    if (name === "surname" && !patterns.surname.test(value)) {
        showError(input, "Pavardė gali būti sudaryta tik iš raidžių");
        return false;
    }

    if (name === "email" && !patterns.email.test(value)) {
        showError(input, "Neteisingas el. pašto formatas");
        return false;
    }

    if (name === "address" && !patterns.address.test(value)) {
        showError(input, "Adresas turi būti įvestas kaip tekstas");
        return false;
    }

    clearError(input);
    return true;
}

// Realaus laiko validacija
inputs.forEach(input => {
    input.dataset.touched = "false";

    if (input.name !== "phone") {

        input.addEventListener("blur", () => {
            input.dataset.touched = "true";
            validateInput(input);
            checkAllFields();
        });

        input.addEventListener("input", () => {
            if (input.dataset.touched === "true") {
                validateInput(input);
                checkAllFields();
            }
        });

    }
});

// Formos siuntimas
form.addEventListener("submit", function(e) {

    let valid = true;

    inputs.forEach(input => {
        if (input.name !== "phone") {
            if (!validateInput(input)) valid = false;
        }
    });

    if (!valid) {
        e.preventDefault();
        return; // jei klaidų – nestabdyti
    }
});
// ====== TELEFONO FORMATAVIMAS ======

const phoneInput = document.querySelector('input[name="phone"]');
phoneInput.dataset.touched = "false";
const submitBtn = document.querySelector('button[type="submit"]');

// leidžiami tik skaičiai, formatas +370 6xx xxxxx
phoneInput.addEventListener("input", () => {
    let digits = phoneInput.value.replace(/\D/g, ""); // pašaliname viską išskyrus skaičius

    if (digits.startsWith("370")) {
        digits = digits; 
    } else if (digits.startsWith("0")) {
        digits = "370" + digits.substring(1);
    } else if (!digits.startsWith("370")) {
        digits = "370" + digits;
    }

    digits = digits.substring(0, 11); // maksimaliai 11 skaitmenų (3706xxxxxxx)

    let formatted = "+";

    if (digits.length > 0) formatted += digits.substring(0, 3); // 370
    if (digits.length > 3) formatted += " " + digits.substring(3, 4); // 6
    if (digits.length > 4) formatted += digits.substring(4, 6); // xx
    if (digits.length > 6) formatted += " " + digits.substring(6); // xxxxx

    phoneInput.value = formatted;

    validatePhone();
    checkAllFields();
});

function validatePhone() {
    if (phoneInput.dataset.touched === "false") return true;

    const digits = phoneInput.value.replace(/\D/g, "");

    if (digits.length !== 11 || !digits.startsWith("3706")) {
        showError(phoneInput, "Telefono numeris turi būti formatu +370 6xx xxxxx");
        return false;
    }

    clearError(phoneInput);
    return true;
}



// ====== SUBMIT MYGTUKO LOGIKA ======

function checkAllFields() {
    let allValid = true;

    inputs.forEach(input => {
        if (input.name !== "phone") {
            if (!validateInput(input)) allValid = false;
        }
    });

    if (!validatePhone()) allValid = false;

    submitBtn.disabled = !allValid;
}

// paleidžiame tikrinimą keičiant bet kurį lauką
inputs.forEach(input => {
    input.addEventListener("input", checkAllFields);
});

// pradžioje mygtukas išjungtas
submitBtn.disabled = true;
