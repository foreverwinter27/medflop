let activeMode = null;
let currentLang = 'bs';

const translations = {
    bs: { 
        welcome_sub: "Neonatalna njega na dlanu", 
        start_btn: "KRENI", 
        choose_mode: "Odaberi mod:", 
        blood_gas_title: "Krvni gasovi:", 
        analyze_btn: "ANALIZIRAJ", 
        result_title: "Izvještaj", 
        close_btn: "Zatvori",
        label_mode: "Mod",
        status_acid: "Acidoza",
        status_alk: "Alkaloza",
        status_norm: "Normalan pH",
        msg_hiper: "Hiperkapnija",
        msg_hipo: "Hipokapnija",
        msg_hypox: "Hipoksemija",
        msg_hiperox: "Hiperoksija",
        msg_norm_ox: "Normalna oksigenacija",
        msg_norm_pco2: "Normalan pCO2"
    },
    en: { 
        welcome_sub: "Neonatal care in your hands", 
        start_btn: "START", 
        choose_mode: "Select mode:", 
        blood_gas_title: "Blood gases:", 
        analyze_btn: "ANALYZE", 
        result_title: "Report", 
        close_btn: "Close",
        label_mode: "Mode",
        status_acid: "Acidosis",
        status_alk: "Alkalosis",
        status_norm: "Normal pH",
        msg_hiper: "Hypercapnia",
        msg_hipo: "Hypocapnia",
        msg_hypox: "Hypoxemia",
        msg_hiperox: "Hyperoxia",
        msg_norm_ox: "Normal Oxygenation",
        msg_norm_pco2: "Normal pCO2"
    }
};


function startApp() {
    document.getElementById('ambulance').classList.add('drive-left');
    setTimeout(() => {
        document.getElementById('welcomeScreen').style.display = 'none';
        document.getElementById('app').classList.remove('hidden');
    }, 800);
}

function selectMode(m, btn) {
    activeMode = m;
    document.querySelectorAll('.m-pill').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
}

function setLanguage(l) {
    currentLang = l;
    document.querySelectorAll('[data-key]').forEach(el => {
        el.innerText = translations[l][el.getAttribute('data-key')];
    });
}

function toggleDarkMode() { document.body.classList.toggle('dark-mode'); }

function analiziraj() {
    if(!activeMode) return alert(currentLang === 'bs' ? "Odaberi mod!" : "Select mode!");
    
    const ph = parseFloat(document.getElementById('phInput').value);
    const pco2 = parseFloat(document.getElementById('pco2Input').value);
    const po2 = parseFloat(document.getElementById('po2Input').value);
    const sao2 = parseFloat(document.getElementById('sao2Input').value);
    
    const t = translations[currentLang];
    let statusArr = [];
    let recsArr = [];

    
    if (ph < 7.35) statusArr.push(t.status_acid);
    else if (ph > 7.45) statusArr.push(t.status_alk);
    else statusArr.push(t.status_norm);

    if (pco2 > 55) statusArr.push(t.msg_hiper);
    else if (pco2 < 35) statusArr.push(t.msg_hipo);
    else statusArr.push(t.msg_norm_pco2);

    if (po2 < 60 || sao2 < 90) statusArr.push(t.msg_hypox);
    else if (sao2 > 95) statusArr.push(t.msg_hiperox);
    else statusArr.push(t.msg_norm_ox);

    
    const isNormal = (ph >= 7.35 && ph <= 7.45) && (pco2 >= 35 && pco2 <= 55) && (sao2 >= 90 && sao2 <= 95);

    if (isNormal) {
        
        recsArr.push(currentLang === 'bs' ? "✅ Sve je uredu. Nastaviti trenutne parametre." : "✅ Everything is fine. Continue with current parameters.");
    } else {
    
        if (ph < 7.35) {
            if (ph >= 7.25) {
                recsArr.push(currentLang === 'bs' ? 
                    "• Povećaj RR za +5/min\n• Povećaj P_insp za +1 cmH2O\n• Povećaj PEEP/PIP za +0.5" : 
                    "• Increase RR by +5/min\n• Increase P_insp by +1 cmH2O\n• Increase PEEP/PIP by +0.5");
            } else {
                recsArr.push(currentLang === 'bs' ? 
                    "🚨 pH < 7.25\n• Povećaj RR za +10/min\n• Povećaj P_insp za +2 cmH2O\n• Povećaj PEEP/PIP za +1" : 
                    "🚨 pH < 7.25\n• Increase RR by +10/min\n• Increase P_insp by +2 cmH2O\n• Increase PEEP/PIP by +1");
            }
        }

        
        if (activeMode === "CPAP") {
            if (sao2 < 90 || po2 < 60) {
                recsArr.push(currentLang === 'bs' ? "Indikacija za SURFAKTANT ili povećaj PEEP." : "Indication for SURFACTANT or increase PEEP.");
            } else if (sao2 > 95) {
                recsArr.push(currentLang === 'bs' ? "Smanji FiO2." : "Decrease FiO2.");
            }
        } 
        else if (activeMode === "AC" || activeMode === "SIMV") {
            if (pco2 > 55) recsArr.push(currentLang === 'bs' ? "Povećaj RR ili PIP." : "Increase RR or PIP.");
            else if (pco2 < 35) recsArr.push(currentLang === 'bs' ? "Smanji RR ili VT/PIP." : "Decrease RR or VT/PIP.");
        } 
        else if (activeMode === "PC") {
            if (pco2 > 55) recsArr.push(currentLang === 'bs' ? "Povećaj P_insp." : "Increase P_insp.");
            else if (pco2 < 35) recsArr.push(currentLang === 'bs' ? "Smanji P_insp." : "Decrease P_insp.");
        } 
        else if (activeMode === "HFOV") {
            if (pco2 > 55) recsArr.push(currentLang === 'bs' ? "Povećaj amplitudu." : "Increase amplitude.");
            else if (pco2 < 35) recsArr.push(currentLang === 'bs' ? "Smanji amplitudu." : "Decrease amplitude.");
        }
    }


    document.getElementById('patientData').innerHTML = `
        <div><b>${t.label_mode}:</b> ${activeMode}</div>
        <div><b>pH:</b> ${ph || '--'}</div>
        <div><b>pCO2:</b> ${pco2 || '--'}</div>
        <div><b>pO2:</b> ${po2 || '--'}</div>
        <div><b>SaO2:</b> ${sao2 || '--'}%</div>
    `;
    document.getElementById('gasAnalysis').innerText = statusArr.join(" | ");
    document.getElementById('recommendations').innerText = recsArr.join("\n\n");
    document.getElementById('resultModal').classList.remove('hidden');
}

    
    document.getElementById('patientData').innerHTML = `
        <div><b>${t.label_mode}:</b> ${activeMode}</div>
        <div><b>pH:</b> ${ph || '--'}</div>
        <div><b>pCO2:</b> ${pco2 || '--'}</div>
        <div><b>pO2:</b> ${po2 || '--'}</div>
        <div><b>SaO2:</b> ${sao2 || '--'}%</div>
    `;
    document.getElementById('gasAnalysis').innerText = statusArr.join(" | ");
    document.getElementById('recommendations').innerText = recsArr.join("\n\n");
    document.getElementById('resultModal').classList.remove('hidden');


function closeModal() { document.getElementById('resultModal').classList.add('hidden'); }