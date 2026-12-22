
const SETTINGS = {
  depositPerPerson: 1500000,
  cardNumber: "5859831162479496",
  apiUrl: "https://script.google.com/macros/s/AKfycbzPY6pdRXB3y0HPjLqtfmL3a1Cr4_3ydw37QV27hAA8WMYJXGLXXDmRLmNp3gRKnLkT/exec"
};

const guestList = document.getElementById("guestList");
const contactNameInput = document.getElementById("contactName");
const addGuestButton = document.getElementById("addGuest");
const guestCount = document.getElementById("guestCount");
const perPerson = document.getElementById("perPerson");
const totalAmount = document.getElementById("totalAmount");
const receiptInput = document.getElementById("receipt");
const uploadTitle = document.getElementById("uploadTitle");
const uploadHint = document.getElementById("uploadHint");
const form = document.getElementById("rsvpForm");
const formMessage = document.getElementById("formMessage");
const copyCardButton = document.getElementById("copyCard");

const formatMoney = value => new Intl.NumberFormat("fa-IR").format(value);



function addGuestRow(value = "") {
  const row = document.createElement("div");
  row.className = "guest-row";

  const index = document.createElement("span");
  index.className = "guest-index";

  const input = document.createElement("input");
  input.type = "text";
  input.placeholder = "نام و نام خانوادگی مهمان";
  input.value = value;
  input.required = true;
  input.maxLength = 100;
  input.setAttribute("aria-label", "نام مهمان");

  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "remove-guest";
  remove.textContent = "حذف";
  remove.setAttribute("aria-label", "حذف این مهمان");

  remove.addEventListener("click", () => {
    row.remove();
    updateSummary();
  });

  row.append(index, input, remove);
  guestList.appendChild(row);

  updateSummary();
}


function updateSummary() {
  const companionCount = guestList.children.length;
  const totalCount = companionCount + 1;

  guestCount.textContent = `${formatMoney(totalCount)} نفر`;

  perPerson.textContent =
    `${formatMoney(SETTINGS.depositPerPerson)} تومان`;

  totalAmount.innerHTML =
    `${formatMoney(totalCount * SETTINGS.depositPerPerson)} <small>تومان</small>`;

  const eventPrice = document.getElementById("eventPrice");

  if (eventPrice) {
    eventPrice.textContent =
      `${formatMoney(SETTINGS.depositPerPerson)} تومان`;
  }

  [...guestList.children].forEach((row, i) => {
    row.querySelector(".guest-index").textContent =
      formatMoney(i + 2);
  });
}
updateSummary();
addGuestButton.addEventListener("click", () => {
  // اضافه کردن مسئول ثبت‌نام به‌عنوان اولین نفر لیست

if (guestList.children.length >= SETTINGS.maxGuests - 1) {
    showMessage("برای تعداد بیشتر، لطفاً با میزبان هماهنگ کن.", true);
    return;
  }
  addGuestRow();
});

receiptInput.addEventListener("change", () => {
  const file = receiptInput.files[0];
  if (!file) {
    uploadTitle.textContent = "انتخاب تصویر رسید";
    uploadHint.textContent = "فرمت‌های JPG، PNG یا PDF · حداکثر ۵ مگابایت";
    return;
  }
  const allowed = ["image/jpeg", "image/png", "application/pdf"];
  if (!allowed.includes(file.type) || file.size > 5 * 1024 * 1024) {
    receiptInput.value = "";
    uploadTitle.textContent = "انتخاب تصویر رسید";
    uploadHint.textContent = "فایل معتبر JPG، PNG یا PDF تا ۵ مگابایت انتخاب کن.";
    showMessage("فرمت یا حجم فایل مناسب نیست.", true);
    return;
  }
  uploadTitle.textContent = file.name;
  uploadHint.textContent = "فایل انتخاب شد؛ بعد از اتصال بک‌اند به‌صورت امن ارسال می‌شود.";
});

function showMessage(message, isError = false) {
  formMessage.textContent = message;
  formMessage.className = `form-message${isError ? " error" : ""}`;
  formMessage.style.display = "block";
}



copyCardButton.addEventListener("click", async () => {
  const cardNumber = document
    .getElementById("cardNumber")
    .textContent
    .trim()
    .replace(/-/g, "")
    .replace(/\s/g, "");

  try {
    await navigator.clipboard.writeText(cardNumber);
    copyCardButton.textContent = "کپی شد";
    showMessage("شماره کارت با موفقیت کپی شد.");
  } catch (error) {
    const textarea = document.createElement("textarea");
    textarea.value = cardNumber;
    document.body.appendChild(textarea);
    textarea.select();

    const copied = document.execCommand("copy");
    textarea.remove();

    if (copied) {
      copyCardButton.textContent = "کپی شد";
      showMessage("شماره کارت با موفقیت کپی شد.");
    } else {
      showMessage("کپی انجام نشد؛ شماره کارت را دستی انتخاب کن.", true);
    }
  }
});


form.addEventListener("submit", async event => {
  event.preventDefault();

  if (!form.reportValidity()) return;

  const coordinatorName = contactNameInput.value.trim();

  const names = [
    coordinatorName,
    ...[...guestList.querySelectorAll("input")]
      .map(input => input.value.trim())
  ];

  const phone = document.getElementById("phone").value
    .trim()
    .replace(/[۰-۹]/g, digit => "۰۱۲۳۴۵۶۷۸۹".indexOf(digit))
    .replace(/[٠-٩]/g, digit => "٠١٢٣٤٥٦٧٨٩".indexOf(digit));

  const receiptText = document.getElementById("receiptText").value.trim();
  const file = receiptInput.files[0] || null;
  const terms = document.getElementById("terms");

  if (!coordinatorName || !phone) {
    showMessage("لطفاً نام مسئول ثبت‌نام و شماره موبایل را وارد کن.", true);
    return;
  }

  if (names.some(name => !name)) {
    showMessage("لطفاً اسم تمام مهمان‌ها را کامل وارد کن.", true);
    return;
  }

  if (names.length > SETTINGS.maxGuests) {
    showMessage("تعداد مهمان‌ها بیشتر از حد مجاز است.", true);
    return;
  }

  if (!receiptText && !file) {
    showMessage("لطفاً تصویر رسید یا متن پیامک بانکی را وارد کن.", true);
    return;
  }

  if (terms && !terms.checked) {
    showMessage("لطفاً تأیید قوانین را فعال کن.", true);
    return;
  }

  // ادامه کد قبلی ثبت‌نام از اینجا بدون تغییر


  const submitButton = form.querySelector('[type="submit"]');
  const originalButtonText = submitButton.textContent;

  submitButton.disabled = true;
  submitButton.textContent = "در حال ارسال اطلاعات...";

  try {
    let fileData = null;

    // Convert receipt file to Base64
    if (file) {
      fileData = await new Promise((resolve, reject) => {
        const reader = new FileReader();

        reader.onload = () => {
          const base64 = String(reader.result).split(",")[1];

          if (!base64) {
            reject(new Error("Could not read receipt file."));
            return;
          }

          resolve({
            name: file.name,
            mimeType: file.type,
            base64: base64
          });
        };

        reader.onerror = () => {
          reject(new Error("Could not read receipt file."));
        };

        reader.readAsDataURL(file);
      });
    }

    const response = await fetch(SETTINGS.apiUrl, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain;charset=utf-8"
      },
      body: JSON.stringify({
        action: "registerWithPayment",
        coordinatorName: coordinatorName,
        phone: phone,
        guestNames: names,
        receiptText: receiptText,
        file: fileData
      })
    });

    const result = await response.json();

    if (!result.success) {
      throw new Error(result.message || "Registration failed.");
    }

    sessionStorage.setItem(
      "partyRegistration",
      JSON.stringify({
        registrationId: result.registrationId,
        accessToken: result.accessToken,
        attendeeCount: result.attendeeCount,
        totalDeposit: result.totalDeposit
      })
    );

    showMessage(
      `ثبت‌نام و اطلاعات پرداخت با موفقیت ارسال شد. تعداد مهمان‌ها: ${formatMoney(result.attendeeCount)} نفر. وضعیت پرداخت: در انتظار بررسی میزبان.`
    );

    console.log("Registration completed:", {
      attendeeCount: result.attendeeCount,
      totalDeposit: result.totalDeposit,
      paymentStatus: result.paymentStatus
    });

  } catch (error) {
    console.error("Registration error:", error);

    showMessage(
      "ارسال اطلاعات انجام نشد. لطفاً دوباره تلاش کن.",
      true
    );

  } finally {
    submitButton.disabled = false;
    submitButton.textContent = originalButtonText;
  }
});

// New Year Countdown - Tehran Time
const countdownTarget = new Date(
  "2026-12-31T17:00:00+03:30"
).getTime();

const countdownElements = {
  days: document.getElementById("countdownDays"),
  hours: document.getElementById("countdownHours"),
  minutes: document.getElementById("countdownMinutes"),
  seconds: document.getElementById("countdownSeconds")
};

const countdownSection = document.getElementById("christmasCountdown");

function updateCountdown() {
  const now = Date.now();
  const difference = countdownTarget - now;

  if (difference <= 0) {
    countdownSection.innerHTML = `
      <h2>سال نو مبارک! 🎉</h2>
      <p>به امید سالی پر از شادی و اتفاق‌های قشنگ</p>
    `;
    return;
  }

  const days = Math.floor(difference / (1000 * 60 * 60 * 24));
  const hours = Math.floor((difference / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((difference / (1000 * 60)) % 60);
  const seconds = Math.floor((difference / 1000) % 60);

const formatNumber = number =>
  new Intl.NumberFormat("fa-IR", {
    minimumIntegerDigits: 2,
    useGrouping: false
  }).format(number);

  countdownElements.days.textContent = formatNumber(days);
  countdownElements.hours.textContent = formatNumber(hours);
  countdownElements.minutes.textContent = formatNumber(minutes);
  countdownElements.seconds.textContent = formatNumber(seconds);
}

if (countdownSection) {
  updateCountdown();
  setInterval(updateCountdown, 1000);
}
