/**
 * Toolora — Calculator Tools Module (Tools 11–15)
 * 11. Percentage Calculator
 * 12. BMI Calculator
 * 13. Age Calculator
 * 14. EMI Calculator
 * 15. Compound Interest Calculator
 */
document.addEventListener("DOMContentLoaded", function () {
  const toolId = document.body.getAttribute("data-tool");

  /* =========================================================
     11. Percentage Calculator
     ========================================================= */
  if (toolId === "percentage-calculator") {
    const fmt = (n) => Number.isFinite(n) ? Number(n.toFixed(4)).toLocaleString(undefined, { maximumFractionDigits: 4 }) : "—";

    // Mode 1: What is X% of Y?
    const p1Btn = document.getElementById("pct1CalcBtn");
    const calc1 = () => {
      const x = parseFloat(document.getElementById("pct1X").value);
      const y = parseFloat(document.getElementById("pct1Y").value);
      const res = document.getElementById("pct1Result");
      if (!Number.isFinite(x) || !Number.isFinite(y)) { res.textContent = "Please enter valid numbers."; return; }
      const val = (x / 100) * y;
      res.innerHTML = `<div class="result-highlight">${fmt(val)}</div><div class="form-hint">${fmt(x)}% of ${fmt(y)} equals ${fmt(val)}</div>`;
    };
    p1Btn?.addEventListener("click", calc1);

    // Mode 2: X is what % of Y?
    const calc2 = () => {
      const x = parseFloat(document.getElementById("pct2X").value);
      const y = parseFloat(document.getElementById("pct2Y").value);
      const res = document.getElementById("pct2Result");
      if (!Number.isFinite(x) || !Number.isFinite(y) || y === 0) { res.textContent = "Enter valid numbers (total cannot be 0)."; return; }
      const val = (x / y) * 100;
      res.innerHTML = `<div class="result-highlight">${fmt(val)}%</div><div class="form-hint">${fmt(x)} is ${fmt(val)}% of ${fmt(y)}</div>`;
    };
    document.getElementById("pct2CalcBtn")?.addEventListener("click", calc2);

    // Mode 3: Percentage change from X to Y
    const calc3 = () => {
      const x = parseFloat(document.getElementById("pct3X").value);
      const y = parseFloat(document.getElementById("pct3Y").value);
      const res = document.getElementById("pct3Result");
      if (!Number.isFinite(x) || !Number.isFinite(y) || x === 0) { res.textContent = "Enter valid numbers (starting value cannot be 0)."; return; }
      const diff = y - x;
      const pct = (diff / Math.abs(x)) * 100;
      const label = diff > 0 ? "Increase" : diff < 0 ? "Decrease" : "No change";
      res.innerHTML = `<div class="result-highlight">${diff > 0 ? "+" : ""}${fmt(pct)}%</div><div class="form-hint">${label} of ${fmt(Math.abs(diff))} (from ${fmt(x)} to ${fmt(y)})</div>`;
    };
    document.getElementById("pct3CalcBtn")?.addEventListener("click", calc3);

    // Mode 4: Increase / Decrease Y by X%
    const calc4 = () => {
      const base = parseFloat(document.getElementById("pct4Base").value);
      const pct = parseFloat(document.getElementById("pct4Pct").value);
      const dir = document.getElementById("pct4Dir").value;
      const res = document.getElementById("pct4Result");
      if (!Number.isFinite(base) || !Number.isFinite(pct)) { res.textContent = "Please enter valid numbers."; return; }
      const delta = (pct / 100) * base;
      const finalVal = dir === "inc" ? base + delta : base - delta;
      res.innerHTML = `<div class="result-highlight">${fmt(finalVal)}</div><div class="form-hint">${dir === "inc" ? "Added" : "Subtracted"} ${fmt(delta)} (${fmt(pct)}%)</div>`;
    };
    document.getElementById("pct4CalcBtn")?.addEventListener("click", calc4);

    calc1(); calc2(); calc3(); calc4();
  }

  /* =========================================================
     12. BMI Calculator
     ========================================================= */
  if (toolId === "bmi-calculator") {
    const unitSel = document.getElementById("bmiUnit");
    const metricWrap = document.getElementById("bmiMetricFields");
    const imperialWrap = document.getElementById("bmiImperialFields");
    const valEl = document.getElementById("bmiValue");
    const catEl = document.getElementById("bmiCategory");
    const descEl = document.getElementById("bmiDescription");
    const rangeEl = document.getElementById("bmiHealthyRange");
    const marker = document.getElementById("bmiMarker");

    unitSel.addEventListener("change", () => {
      const isMetric = unitSel.value === "metric";
      metricWrap.style.display = isMetric ? "" : "none";
      imperialWrap.style.display = isMetric ? "none" : "";
    });

    function calculateBmi() {
      let heightM = 0;
      let weightKg = 0;
      const isMetric = unitSel.value === "metric";

      if (isMetric) {
        const cm = parseFloat(document.getElementById("bmiHeightCm").value);
        weightKg = parseFloat(document.getElementById("bmiWeightKg").value);
        if (!cm || !weightKg || cm <= 0 || weightKg <= 0) {
          window.showToast("Enter positive height and weight values.", "error");
          return;
        }
        heightM = cm / 100;
      } else {
        const ft = parseFloat(document.getElementById("bmiHeightFt").value) || 0;
        const inch = parseFloat(document.getElementById("bmiHeightIn").value) || 0;
        const lb = parseFloat(document.getElementById("bmiWeightLb").value);
        const totalIn = ft * 12 + inch;
        if (totalIn <= 0 || !lb || lb <= 0) {
          window.showToast("Enter positive height and weight values.", "error");
          return;
        }
        heightM = totalIn * 0.0254;
        weightKg = lb * 0.45359237;
      }

      const bmi = weightKg / (heightM * heightM);
      valEl.textContent = bmi.toFixed(1);

      let cat = "", desc = "", color = "";
      if (bmi < 18.5) {
        cat = "Underweight";
        color = "#3b82f6";
        desc = "Your BMI falls below the standard healthy weight range. Consider speaking with a healthcare professional about balanced nutrition.";
      } else if (bmi < 25) {
        cat = "Normal Weight";
        color = "#10b981";
        desc = "Your BMI is within the standard healthy weight range for most adults. Maintain balanced eating and regular physical activity.";
      } else if (bmi < 30) {
        cat = "Overweight";
        color = "#f59e0b";
        desc = "Your BMI is above the standard range. Note that BMI does not measure muscle mass directly—consult a clinician for personalized guidance.";
      } else {
        cat = "Obese";
        color = "#ef4444";
        desc = "Your BMI is in the obese category. A healthcare provider can evaluate your overall health and suggest tailored wellness goals.";
      }

      catEl.textContent = cat;
      catEl.style.color = color;
      descEl.textContent = desc;

      const minKg = 18.5 * heightM * heightM;
      const maxKg = 24.9 * heightM * heightM;
      rangeEl.textContent = isMetric
        ? `${minKg.toFixed(1)} kg – ${maxKg.toFixed(1)} kg`
        : `${(minKg * 2.20462).toFixed(1)} lb – ${(maxKg * 2.20462).toFixed(1)} lb`;

      // Position marker cleanly across 14–40 BMI scale
      const pos = Math.max(2, Math.min(98, ((bmi - 14) / (40 - 14)) * 100));
      marker.style.left = `${pos}%`;
    }

    document.getElementById("bmiCalcBtn")?.addEventListener("click", calculateBmi);
    calculateBmi();
  }

  /* =========================================================
     13. Age Calculator
     ========================================================= */
  if (toolId === "age-calculator") {
    const dobInput = document.getElementById("ageDob");
    const asOfInput = document.getElementById("ageAsOf");
    const yearsEl = document.getElementById("ageYears");
    const monthsEl = document.getElementById("ageMonths");
    const daysEl = document.getElementById("ageDays");
    const totalDaysEl = document.getElementById("ageTotalDays");
    const totalWeeksEl = document.getElementById("ageTotalWeeks");
    const nextBdayEl = document.getElementById("ageNextBday");
    const bornDayEl = document.getElementById("ageBornDay");

    const today = new Date();
    const toDateStr = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    asOfInput.value = toDateStr(today);
    if (!dobInput.value) dobInput.value = "1998-06-15";

    function calcAge() {
      if (!dobInput.value || !asOfInput.value) return;
      const dob = new Date(`${dobInput.value}T00:00:00`);
      const asOf = new Date(`${asOfInput.value}T00:00:00`);

      if (dob > asOf) {
        window.showToast("Date of birth cannot be after the target date.", "error");
        return;
      }

      let years = asOf.getFullYear() - dob.getFullYear();
      let months = asOf.getMonth() - dob.getMonth();
      let days = asOf.getDate() - dob.getDate();

      if (days < 0) {
        months -= 1;
        const prevMonth = new Date(asOf.getFullYear(), asOf.getMonth(), 0);
        days += prevMonth.getDate();
      }
      if (months < 0) {
        years -= 1;
        months += 12;
      }

      const diffMs = asOf.getTime() - dob.getTime();
      const totalDays = Math.floor(diffMs / 86400000);
      const totalWeeks = Math.floor(totalDays / 7);

      const bdayMonth = dob.getMonth();
      const bdayDay = dob.getDate();
      const makeBirthday = (year) => {
        const lastDay = new Date(year, bdayMonth + 1, 0).getDate();
        return new Date(year, bdayMonth, Math.min(bdayDay, lastDay));
      };
      let nextBday = makeBirthday(asOf.getFullYear());
      if (nextBday < asOf) {
        nextBday = makeBirthday(asOf.getFullYear() + 1);
      }
      const daysToNext = Math.round((nextBday.getTime() - asOf.getTime()) / 86400000);
      const dayNames = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

      yearsEl.textContent = years;
      monthsEl.textContent = months;
      daysEl.textContent = days;
      totalDaysEl.textContent = totalDays.toLocaleString();
      totalWeeksEl.textContent = totalWeeks.toLocaleString();
      nextBdayEl.textContent = daysToNext === 0 ? "Today! 🎉" : `${daysToNext} days`;
      bornDayEl.textContent = dayNames[dob.getDay()];
    }

    document.getElementById("ageCalcBtn")?.addEventListener("click", calcAge);
    dobInput.addEventListener("change", calcAge);
    asOfInput.addEventListener("change", calcAge);
    calcAge();
  }

  /* =========================================================
     14. EMI Calculator
     ========================================================= */
  if (toolId === "emi-calculator") {
    const amountEl = document.getElementById("emiAmount");
    const rateEl = document.getElementById("emiRate");
    const tenureEl = document.getElementById("emiTenure");
    const tenureType = document.getElementById("emiTenureType");
    const currencyEl = document.getElementById("emiCurrency");

    const monthlyOut = document.getElementById("emiMonthly");
    const interestOut = document.getElementById("emiTotalInterest");
    const totalOut = document.getElementById("emiTotalPayment");
    const barPrincipal = document.getElementById("emiBarPrincipal");
    const barInterest = document.getElementById("emiBarInterest");
    const scheduleBody = document.getElementById("emiScheduleBody");

    function calcEmi() {
      const P = parseFloat(amountEl.value);
      const annualRate = parseFloat(rateEl.value);
      const rawTenure = parseFloat(tenureEl.value);
      const sym = currencyEl.value;

      if (!Number.isFinite(P) || P <= 0 || !Number.isFinite(annualRate) || annualRate < 0 || !Number.isFinite(rawTenure) || rawTenure <= 0) {
        window.showToast("Enter valid loan amount, interest rate, and tenure.", "error");
        return;
      }

      const rawMonths = tenureType.value === "years" ? Math.round(rawTenure * 12) : Math.round(rawTenure);
      if (rawMonths <= 0) {
        window.showToast("Tenure must be at least 1 month.", "error");
        return;
      }
      const n = Math.min(1200, rawMonths);
      const r = annualRate / 12 / 100;

      const emi = r === 0 ? P / n : (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1);
      const totalPayment = emi * n;
      const totalInterest = totalPayment - P;

      monthlyOut.textContent = window.formatCurrency(emi, sym);
      interestOut.textContent = window.formatCurrency(totalInterest, sym);
      totalOut.textContent = window.formatCurrency(totalPayment, sym);

      const pPct = Math.max(0, Math.min(100, (P / totalPayment) * 100));
      barPrincipal.style.width = `${pPct.toFixed(2)}%`;
      barInterest.style.width = `${(100 - pPct).toFixed(2)}%`;

      // Build yearly summary schedule
      let balance = P;
      const rows = [];
      let year = 1;
      let yearPrincipal = 0;
      let yearInterest = 0;
      for (let m = 1; m <= n; m++) {
        const interestPaid = balance * r;
        const principalPaid = Math.min(balance, emi - interestPaid);
        balance = Math.max(0, balance - principalPaid);
        yearPrincipal += principalPaid;
        yearInterest += interestPaid;
        if (m % 12 === 0 || m === n) {
          rows.push(`<tr>
            <td>Year ${year}</td>
            <td>${window.formatCurrency(yearPrincipal, sym)}</td>
            <td>${window.formatCurrency(yearInterest, sym)}</td>
            <td>${window.formatCurrency(balance, sym)}</td>
          </tr>`);
          year++;
          yearPrincipal = 0;
          yearInterest = 0;
        }
      }
      scheduleBody.innerHTML = rows.join("");
    }

    document.getElementById("emiCalcBtn")?.addEventListener("click", calcEmi);
    [amountEl, rateEl, tenureEl, tenureType, currencyEl].forEach((el) => el.addEventListener("change", calcEmi));
    calcEmi();
  }

  /* =========================================================
     15. Compound Interest Calculator
     ========================================================= */
  if (toolId === "compound-interest-calculator") {
    const pEl = document.getElementById("ciPrincipal");
    const cEl = document.getElementById("ciMonthly");
    const rEl = document.getElementById("ciRate");
    const yEl = document.getElementById("ciYears");
    const freqEl = document.getElementById("ciFreq");
    const symEl = document.getElementById("ciCurrency");

    const finalOut = document.getElementById("ciFinal");
    const contribOut = document.getElementById("ciContrib");
    const earnedOut = document.getElementById("ciEarned");
    const barPrincipal = document.getElementById("ciBarPrincipal");
    const barInterest = document.getElementById("ciBarInterest");
    const tableBody = document.getElementById("ciTableBody");

    function calcCompound() {
      const P = parseFloat(pEl.value) || 0;
      const monthly = parseFloat(cEl.value) || 0;
      const rate = parseFloat(rEl.value) || 0;
      const years = Math.min(100, Math.max(1, parseInt(yEl.value, 10) || 1));
      const n = parseInt(freqEl.value, 10) || 12;
      const sym = symEl.value;

      if (P < 0 || monthly < 0 || rate < 0 || !Number.isFinite(P) || !Number.isFinite(monthly) || !Number.isFinite(rate)) {
        window.showToast("Please enter non-negative principal, contribution, and rate values.", "error");
        return;
      }

      // Month-by-month simulation supporting compounding frequency n
      const r = rate / 100;
      const monthlyFactor = Math.pow(1 + r / n, n / 12) - 1;
      let balance = P;
      let contributed = P;
      const rows = [];

      for (let yr = 1; yr <= years; yr++) {
        for (let m = 1; m <= 12; m++) {
          balance = balance * (1 + monthlyFactor) + monthly;
          contributed += monthly;
        }
        const interestSoFar = balance - contributed;
        rows.push(`<tr>
          <td>Year ${yr}</td>
          <td>${window.formatCurrency(contributed, sym)}</td>
          <td>${window.formatCurrency(interestSoFar, sym)}</td>
          <td><strong>${window.formatCurrency(balance, sym)}</strong></td>
        </tr>`);
      }

      const interestTotal = balance - contributed;
      finalOut.textContent = window.formatCurrency(balance, sym);
      contribOut.textContent = window.formatCurrency(contributed, sym);
      earnedOut.textContent = window.formatCurrency(interestTotal, sym);

      const cPct = balance > 0 ? Math.max(0, Math.min(100, (contributed / balance) * 100)) : 100;
      barPrincipal.style.width = `${cPct.toFixed(2)}%`;
      barInterest.style.width = `${Math.max(0, 100 - cPct).toFixed(2)}%`;
      tableBody.innerHTML = rows.join("");
    }

    document.getElementById("ciCalcBtn")?.addEventListener("click", calcCompound);
    [pEl, cEl, rEl, yEl, freqEl, symEl].forEach((el) => el.addEventListener("change", calcCompound));
    calcCompound();
  }
});
